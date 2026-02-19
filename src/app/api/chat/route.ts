import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { getOpenClawClient } from "@/lib/openclaw/client";
import { db } from "@/lib/db";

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
    const session = await getServerSession();
    if (!session?.user?.email) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const user = await db.user.findUnique({ where: { email: session.user.email } });
    if (!user) return Response.json({ error: "User not found" }, { status: 401 });
    if ((user as any).suspended) return Response.json({ error: "Account suspended" }, { status: 403 });

    const body = await req.json();
    const message = body.message;
    if (!message) return Response.json({ error: "Message required" }, { status: 400 });

    // Support both old (sessionId) and new (conversationId) format
    let convId = body.conversationId || null;
    let ocSessionId = body.sessionId || null;
    let isNew = false;

    // If conversationId provided, use it
    if (convId) {
      ocSessionId = `agent:conv:${convId}:main`;
    }
    // If neither, create new conversation
    else if (!ocSessionId) {
      const conv = await db.conversation.create({ data: { userId: user.id, title: generateTitle(message) } });
      convId = conv.id;
      ocSessionId = `agent:conv:${convId}:main`;
      isNew = true;
    }

    // Save user message to DB (only if we have a conversation)
    if (convId) {
      await db.message.create({ data: { conversationId: convId, userId: user.id, role: "user", content: message } });
      // Auto-title: update if still "New Chat"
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

    const stream = new ReadableStream({
      async start(controller) {
        try {
          // Send meta info (conversationId for frontend to update URL)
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
            onDone: async () => {
              try {
                if (convId && fullResponse) {
                  await db.message.create({ data: { conversationId: convId, userId: user.id, role: "assistant", content: fullResponse } });
                  await db.conversation.update({ where: { id: convId }, data: { updatedAt: new Date() } });
                  const tokensEst = Math.ceil((message.length + fullResponse.length) / 4);
                  await db.user.update({ where: { id: user.id }, data: { tokensUsed: { increment: tokensEst } } });
                }
              } catch (e) { console.error("[chat] save error:", e); }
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
