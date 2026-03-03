
import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { db } from "@/lib/db";



export async function GET(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const url = new URL(req.url);
  const page = parseInt(url.searchParams.get("page") || "1");
  const limit = parseInt(url.searchParams.get("limit") || "50");
  const userId = url.searchParams.get("userId") || "";
  const type = url.searchParams.get("type") || "";

  const where: any = {};
  if (userId) where.userId = userId;
  if (type) where.type = type;

  const [transactions, total, summary] = await Promise.all([
    db.creditTransaction.findMany({
      where,
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.creditTransaction.count({ where }),
    db.$queryRaw<{ totalAdded: number; totalSpent: number; totalTransactions: number; uniqueUsers: number }[]>`
      SELECT 
        COALESCE(SUM(CASE WHEN amount > 0 THEN amount ELSE 0 END), 0)::float as "totalAdded",
        COALESCE(SUM(CASE WHEN amount < 0 THEN ABS(amount) ELSE 0 END), 0)::float as "totalSpent",
        COUNT(*)::int as "totalTransactions",
        COUNT(DISTINCT "userId")::int as "uniqueUsers"
      FROM "CreditTransaction"
    `,
  ]);

  const userBalances = await db.user.findMany({
    select: { id: true, name: true, email: true, creditBalance: true, plan: true },
    orderBy: { creditBalance: "desc" },
    take: 10,
  });

  return NextResponse.json({
    transactions,
    total,
    page,
    limit,
    summary: summary[0] || {},
    topBalances: userBalances,
  });
}

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { userId, amount, description } = await req.json();
  if (!userId || !amount) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  const parsedAmount = parseFloat(amount);

  const updatedUser = await db.user.update({
    where: { id: userId },
    data: { creditBalance: { increment: parsedAmount } },
    select: { creditBalance: true },
  });

  const tx = await db.creditTransaction.create({
    data: {
      userId,
      amount: parsedAmount,
      balance: updatedUser.creditBalance,
      type: parsedAmount > 0 ? "admin_credit" : "admin_debit",
      description: description || "Admin adjustment",
    },
  });

  return NextResponse.json(tx);
}
