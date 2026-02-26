import { getSession } from "@/lib/get-session";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

const REFERRAL_REWARD = 2.00; // $2 credit to referrer when referee converts to paid

async function getOrCreateReferralCode(userId: string): Promise<string> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { referralCode: true },
  }) as any;

  if (user?.referralCode) return user.referralCode;

  // Generate: first 8 chars of userId, uppercase
  const code = userId.slice(0, 8).toUpperCase();
  await db.$executeRaw`UPDATE "User" SET "referralCode" = ${code} WHERE "id" = ${userId} AND "referralCode" IS NULL`;
  return code;
}

// GET  -  referral stats + code
export async function GET() {
  const session = await getSession();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await db.user.findUnique({ where: { email: session.user.email } }) as any;
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const code = await getOrCreateReferralCode(user.id);

  const referrals = await db.$queryRaw<any[]>`
    SELECT r.id, r.status, r."rewardAmount", r."convertedAt", r."createdAt",
           u.name AS "refereeName", u.email AS "refereeEmail"
    FROM "Referral" r
    JOIN "User" u ON u.id = r."refereeId"
    WHERE r."referrerId" = ${user.id}
    ORDER BY r."createdAt" DESC
    LIMIT 50
  `;

  const totalReward = referrals
    .filter((r) => r.status === "rewarded")
    .reduce((s: number, r: any) => s + Number(r.rewardAmount), 0);

  const converted = referrals.filter((r) => r.status !== "pending").length;

  return NextResponse.json({
    code,
    referralUrl: `${process.env.NEXTAUTH_URL}/?ref=${code}`,
    stats: {
      total: referrals.length,
      converted,
      pending: referrals.length - converted,
      totalRewardEarned: totalReward.toFixed(2),
    },
    referrals: referrals.map((r) => ({
      id: r.id,
      status: r.status,
      rewardAmount: Number(r.rewardAmount).toFixed(2),
      convertedAt: r.convertedAt,
      createdAt: r.createdAt,
      refereeName: r.refereeName || r.refereeEmail?.split("@")[0],
    })),
  });
}

// POST  -  apply referral code during registration
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await db.user.findUnique({ where: { email: session.user.email } }) as any;
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Already referred
  if (user.referredBy) return NextResponse.json({ error: "Already applied a referral code" }, { status: 400 });

  const { code } = await req.json();
  if (!code?.trim()) return NextResponse.json({ error: "Code required" }, { status: 400 });

  const referrer = await db.$queryRaw<any[]>`
    SELECT id FROM "User" WHERE UPPER("referralCode") = ${code.trim().toUpperCase()} LIMIT 1
  `;

  if (!referrer.length) return NextResponse.json({ error: "Invalid referral code" }, { status: 404 });
  const referrerId = referrer[0].id;
  if (referrerId === user.id) return NextResponse.json({ error: "Cannot refer yourself" }, { status: 400 });

  await db.$transaction([
    db.$executeRaw`UPDATE "User" SET "referredBy" = ${code.trim().toUpperCase()} WHERE "id" = ${user.id}`,
    db.$executeRaw`
      INSERT INTO "Referral" ("id", "referrerId", "refereeId", "code", "status", "rewardAmount", "createdAt")
      VALUES (gen_random_uuid()::text, ${referrerId}, ${user.id}, ${code.trim().toUpperCase()}, 'pending', 0, NOW())
      ON CONFLICT ("refereeId") DO NOTHING
    `,
  ]);

  return NextResponse.json({ success: true, message: "Referral applied!" });
}
