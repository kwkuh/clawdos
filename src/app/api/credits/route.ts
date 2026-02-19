import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { getUserCredits, addCredits } from "@/lib/credits";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await db.user.findUnique({ where: { email: session.user.email } });
  if (!user) return Response.json({ error: "User not found" }, { status: 404 });

  const credits = await getUserCredits(user.id);
  if (!credits) return Response.json({ error: "User not found" }, { status: 404 });

  // Get recent transactions
  const transactions = await db.$queryRaw`
    SELECT "type", "amount", "balance", "description", "createdAt"
    FROM "CreditTransaction"
    WHERE "userId" = ${user.id}
    ORDER BY "createdAt" DESC
    LIMIT 20
  ` as any[];

  // Get this month's spending
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const monthSpend = await db.$queryRaw`
    SELECT COALESCE(SUM(ABS("amount")), 0) as total
    FROM "CreditTransaction"
    WHERE "userId" = ${user.id}
      AND "type" = 'usage'
      AND "createdAt" >= ${monthStart}
  ` as any[];

  return Response.json({
    ...credits,
    monthSpend: Number(monthSpend[0]?.total || 0),
    transactions: transactions.map((t: any) => ({
      type: t.type,
      amount: Number(t.amount),
      balance: Number(t.balance),
      description: t.description,
      createdAt: t.createdAt,
    })),
  });
}

// Top up credits (will be called by Stripe webhook in production)
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await db.user.findUnique({ where: { email: session.user.email } });
  if (!user) return Response.json({ error: "User not found" }, { status: 404 });

  const body = await req.json();
  const { amount, type = "topup" } = body;

  if (!amount || amount <= 0 || amount > 1000) {
    return Response.json({ error: "Invalid amount" }, { status: 400 });
  }

  const result = await addCredits(user.id, amount, type, `${type}: +$${amount.toFixed(2)}`);

  return Response.json(result);
}

