import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getOpenClawClient } from "@/lib/openclaw/client";
import { db } from "@/lib/db";
import { calculateMessageCost, deductCredits, getMinimumMessageCost } from "@/lib/credits";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function generateTitle(message: string): string {
  const clean = message.replace(/\n/g, " ").trim();
  if (clean.length <= 40) return clean;
  const words = clean.split(" ");
  let title = "";
  for (const w of words) { if ((title + " " + w).length > 40) break; title += (title ? " " : "") + w; }
  return title + "...";
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const user = await db.user.findUnique({ where: { email: session.user.email } });
    if (!user) return Response.json({ error: "User not found" }, { status: 401 });
    if ((user as any).suspended) return Response.json({ error: "Account suspended" }, { status: 403 });

    // Credit check — must have minimum balance
    const currentBalance = Number((user as any).creditBalance) || 0;
    const plan = (user as any).plan || "trial";
    const trialUsed = (user as any).trialMessagesUsed || 0;
    const trialLimit = (user as any).trialMessagesLimit || 50;

    // Trial users: check message count
    if (plan === "trial" && trialUsed >= trialLimit) {
      return Response.json({
        error: "Trial expired",
        code: "TRIAL_EXPIRED",
        message: "Your 50 free trial messages are used up. Choose a plan to continue.",
      }, { status: 402 });
    }

    // Paid users: check credit balance
    if (plan !== "trial" && currentBalance < getMinimumMessageCost()) {
      return Response.json({
        error: "Insufficient credits",
        code: "NO_CREDITS",
        balance: currentBalance,
        message: "Your credit balance is $0.00. Top up to continue.",
      }, { status: 402 });
    }

    const body = await req.json();
    const message = body.message;
    if (!message) return Response.json({ error: "Message required" }, { status: 400 });

    // Check if user has BYOK keys
    const userKeys = await db.userApiKey.findMany({ where: { userId: user.id } });
    const isByok = userKeys.length > 0;

    let convId = body.conversationId || null;
    let ocSessionId = body.sessionId || null;
    let isNew = false;

    if (convId) {
      ocSessionId = `agent:conv:${convId}:main`;
    } else if (!ocSessionId) {
      const conv = await db.conversation.create({ data: { userId: user.id, title: generateTitle(message) } });
      convId = conv.id;
      ocSessionId = `agent:conv:${convId}:main`;
      isNew = true;
    }

    // Save user message
    if (convId) {
      await db.message.create({ data: { conversationId: convId, userId: user.id, role: "user", content: message } });
      if (!isNew) {
        const conv = await db.conversation.findUnique({ where: { id: convId } });
        if (conv?.title === "New Chat") {
          await db.conversation.update({ where: { id: convId }, data: { title: generateTitle(message) } });
        }
      }
    }

    const client = getOpenClawClient();
    const encoder = new TextEncoder();
    let fullResponse = "";
    let detectedModel = "moonshotai/kimi-k2.5"; // default fallback

    const stream = new ReadableStream({
      async start(controller) {
        try {
          if (convId) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "meta", conversationId: convId })}\n\n`));
          }

          await client.sendMessage({
            sessionId: ocSessionId,
            message,
            onChunk: (chunk: string) => {
              fullResponse += chunk;
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "chunk", content: chunk })}\n\n`));
            },
            onThinking: (thought: string) => {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "thinking", content: thought })}\n\n`));
            },
            onModel: (model: string) => {
              // Capture which model OpenClaw actually used
              detectedModel = model;
            },
            onDone: async () => {
              try {
                // Estimate tokens (rough: 1 token ≈ 4 chars)
                const inputTokens = Math.ceil(message.length / 4);
                const outputTokens = Math.ceil(fullResponse.length / 4);

                // Calculate cost
                const cost = await calculateMessageCost(detectedModel, inputTokens, outputTokens, plan, isByok);

                // Deduct credits
                let creditResult = { success: true, newBalance: currentBalance };
                if (plan === "trial") {
                  // Trial: increment message count, don't deduct credits yet
                  await db.user.update({
                    where: { id: user.id },
                    data: { trialMessagesUsed: { increment: 1 } },
                  });
                } else {
                  // Paid: deduct from credit balance
                  creditResult = await deductCredits(
                    user.id,
                    cost.totalCost,
                    `Chat: ${detectedModel} (${inputTokens}+${outputTokens} tokens)`,
                    { model: detectedModel, inputTokens, outputTokens, margin: cost.margin }
                  );
                }

                // Save assistant message with cost tracking
                if (convId && fullResponse) {
                  await db.$executeRaw`
                    INSERT INTO "Message" ("id", "conversationId", "userId", "role", "content", "modelUsed", "tokenCost", "creditCharged", "inputTokens", "outputTokens", "createdAt", "updatedAt")
                    VALUES (gen_random_uuid()::text, ${convId}, ${user.id}, 'assistant', ${fullResponse}, ${detectedModel}, ${cost.ourCost}, ${cost.totalCost}, ${inputTokens}, ${outputTokens}, NOW(), NOW())
                  `;
                  await db.conversation.update({ where: { id: convId }, data: { updatedAt: new Date() } });
                  await db.user.update({ where: { id: user.id }, data: { tokensUsed: { increment: inputTokens + outputTokens } } });
                }

                // Send cost info to frontend
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({
                  type: "usage",
                  model: detectedModel,
                  inputTokens,
                  outputTokens,
                  cost: cost.totalCost,
                  balance: creditResult.newBalance,
                  plan,
                  trialUsed: plan === "trial" ? trialUsed + 1 : undefined,
                  trialLimit: plan === "trial" ? trialLimit : undefined,
                })}\n\n`));

              } catch (e) { console.error("[chat] save/credit error:", e); }
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "done" })}\n\n`));
              controller.close();
            },
            onError: (error: string) => {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "error", content: error })}\n\n`));
              controller.close();
            },
          });
        } catch (error: any) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "error", content: error.message })}\n\n`));
          controller.close();
        }
      },
    });

    return new Response(stream, { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" } });
  } catch (error: any) {
    return Response.json({ error: error.message || "Internal error" }, { status: 500 });
  }
}
