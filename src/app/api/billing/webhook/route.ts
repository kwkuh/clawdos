// src/app/api/billing/webhook/route.ts
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { calculateEffectiveCredits, PLAN_CREDIT_MAP } from "@/lib/polar";
import crypto from "crypto";

const WEBHOOK_SECRET = process.env.POLAR_WEBHOOK_SECRET || "";

function verifySignature(body: string, signature: string | null): boolean {
  if (!WEBHOOK_SECRET) return true;
  if (!signature) return false;
  const expected = crypto
    .createHmac("sha256", WEBHOOK_SECRET)
    .update(body)
    .digest("hex");
  const sig = signature.replace(/^sha256=/, "");
  try {
    const sigBuf = Buffer.from(sig, "hex");
    const expBuf = Buffer.from(expected, "hex");
    if (sigBuf.length !== expBuf.length) return false;
    return crypto.timingSafeEqual(sigBuf, expBuf);
  } catch (_e) {
    return false;
  }
}

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature =
      req.headers.get("webhook-signature") ||
      req.headers.get("x-polar-signature");

    if (!verifySignature(rawBody, signature)) {
      console.warn("[Polar webhook] Invalid signature");
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const event = JSON.parse(rawBody);
    const type = event.type || event.event;
    const data = event.data || event.payload;

    console.log("[Polar webhook] Event:", type);

    switch (type) {
      case "subscription.created":
      case "subscription.updated": {
        const meta = data?.metadata || {};
        const userId = meta.userId;
        const planSlug = meta.planSlug || "claw";
        const customerId = data?.customer_id;

        if (!userId) break;

        const planConfig = PLAN_CREDIT_MAP[planSlug];
        if (!planConfig) break;

        const effectiveCredits = calculateEffectiveCredits(planSlug, planConfig.credits);
        const expiresAt = data?.current_period_end
          ? new Date(data.current_period_end)
          : null;

        await db.$transaction([
          db.$executeRaw`
            UPDATE "User"
            SET plan = ${planSlug},
                "planExpiresAt" = ${expiresAt},
                "creditBalance" = "creditBalance" + ${effectiveCredits},
                "totalCreditsAdded" = "totalCreditsAdded" + ${effectiveCredits}
            WHERE id = ${userId}
          `,
          db.creditTransaction.create({
            data: {
              userId,
              type: "subscription",
              amount: effectiveCredits,
              balance: 0,
              description: `${planSlug} subscription - $${effectiveCredits.toFixed(2)} credits`,
              metadata: { event: type, planSlug, polarCustomerId: customerId, bonus: planConfig.bonus },
            },
          }),
        ]);

        if (customerId) {
          await db.$executeRaw`UPDATE "User" SET "stripeCustomerId" = ${customerId} WHERE id = ${userId}`;
        }

        try {
          const referral = await db.$queryRaw<any[]>`
            SELECT r.id, r."referrerId"
            FROM "Referral" r
            WHERE r."refereeId" = ${userId} AND r."status" = 'pending'
            LIMIT 1
          `;
          if (referral.length > 0) {
            const { id: refId, referrerId } = referral[0];
            const REWARD = 2.0;
            await db.$transaction([
              db.$executeRaw`UPDATE "Referral" SET "status" = 'rewarded', "rewardAmount" = ${REWARD}, "convertedAt" = NOW(), "rewardedAt" = NOW() WHERE "id" = ${refId}`,
              db.$executeRaw`UPDATE "User" SET "creditBalance" = "creditBalance" + ${REWARD}, "totalCreditsAdded" = "totalCreditsAdded" + ${REWARD} WHERE "id" = ${referrerId}`,
            ]);
          }
        } catch (e) {
          console.error("[Polar webhook] Referral reward error:", e);
        }
        break;
      }

      case "order.created": {
        const meta = data?.metadata || {};
        const userId = meta.userId;
        const billingReason = data?.billing_reason || "";

        if (userId && billingReason.startsWith("subscription")) {
          const planSlug = meta.planSlug || "claw";
          const planConfig = PLAN_CREDIT_MAP[planSlug];
          if (planConfig) {
            const effectiveCredits = calculateEffectiveCredits(planSlug, planConfig.credits);
            const customerId = data?.customer_id;
            await db.$transaction([
              db.$executeRaw`
                UPDATE "User"
                SET plan = ${planSlug},
                    "creditBalance" = "creditBalance" + ${effectiveCredits},
                    "totalCreditsAdded" = "totalCreditsAdded" + ${effectiveCredits}
                WHERE id = ${userId}
              `,
              db.creditTransaction.create({
                data: {
                  userId,
                  type: "subscription",
                  amount: effectiveCredits,
                  balance: 0,
                  description: `${planSlug} subscription - $${effectiveCredits.toFixed(2)} credits`,
                  metadata: { event: type, planSlug, polarCustomerId: customerId, billingReason },
                },
              }),
            ]);
            if (customerId) {
              await db.$executeRaw`UPDATE "User" SET "stripeCustomerId" = ${customerId} WHERE id = ${userId}`;
            }
            console.log("[Polar webhook] Plan upgraded via order.created:", planSlug, "user:", userId);
          }
          break;
        }

        const amount = Number(meta.creditAmount || 0);
        if (!userId || !amount) break;

        await db.$transaction([
          db.$executeRaw`
            UPDATE "User"
            SET "creditBalance" = "creditBalance" + ${amount},
                "totalCreditsAdded" = "totalCreditsAdded" + ${amount}
            WHERE id = ${userId}
          `,
          db.creditTransaction.create({
            data: {
              userId,
              type: "top_up",
              amount,
              balance: 0,
              description: `Credit top-up - $${amount.toFixed(2)}`,
              metadata: { event: type, orderId: data?.id },
            },
          }),
        ]);
        break;
      }

      case "subscription.revoked":
      case "subscription.canceled": {
        const meta = data?.metadata || {};
        const userId = meta.userId;
        if (!userId) break;
        await db.$executeRaw`UPDATE "User" SET plan = 'free' WHERE id = ${userId}`;
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (e: any) {
    console.error("[Polar webhook] Error:", e.message);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
