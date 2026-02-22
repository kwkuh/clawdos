import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";

function esc(v: any): string {
  if (v === null || v === undefined) return "";
  const s = String(v);
  if (s.includes(",") || s.includes('"') || s.includes("\n")) return `"${s.replace(/"/g, ''''""'''')}"`; 
  return s;
}

function toCSV(headers: string[], rows: any[][]): string {
  return [headers.map(esc).join(","), ...rows.map(r => r.map(esc).join(","))].join("\n");
}

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const type = req.nextUrl.searchParams.get("type") || "users";
    const format = req.nextUrl.searchParams.get("format") || "csv";

    let csvContent = "";
    let jsonData: any[] = [];
    let filename = "";

    if (type === "users") {
      const users = await db.user.findMany({
        orderBy: { createdAt: "desc" },
        select: {
          id: true, name: true, email: true, plan: true,
          creditBalance: true, totalCreditsAdded: true,
          trialMessagesUsed: true, trialMessagesLimit: true,
          onboarded: true, suspended: true,
          agentName: true, agentPersonality: true, agentUseCase: true,
          channel: true, telegramUsername: true, telegramLinkedAt: true,
          stripeCustomerId: true, planExpiresAt: true,
          createdAt: true, updatedAt: true,
          _count: { select: { conversations: true, messages: true } },
        },
      });
      filename = `jarvis-users-${new Date().toISOString().slice(0,10)}`;
      const headers = ["ID","Name","Email","Plan","Credit Balance","Total Credits Added","Trial Used","Trial Limit","Onboarded","Suspended","Agent Name","Agent Personality","Agent Use Case","Channel","Telegram Username","Telegram Linked At","Stripe Customer ID","Plan Expires At","Conversations","Messages","Created At","Updated At"];
      const rows = users.map(u => [u.id,u.name,u.email,u.plan,Number(u.creditBalance).toFixed(4),Number(u.totalCreditsAdded).toFixed(4),u.trialMessagesUsed,u.trialMessagesLimit,u.onboarded?"Yes":"No",u.suspended?"Yes":"No",u.agentName,u.agentPersonality,u.agentUseCase,u.channel,u.telegramUsername,u.telegramLinkedAt?.toISOString(),u.stripeCustomerId,u.planExpiresAt?.toISOString(),(u as any)._count.conversations,(u as any)._count.messages,u.createdAt.toISOString(),u.updatedAt.toISOString()]);
      csvContent = toCSV(headers, rows);
      jsonData = users.map(u => ({ ...u, creditBalance: Number(u.creditBalance), totalCreditsAdded: Number(u.totalCreditsAdded) }));

    } else if (type === "credits") {
      const txns = await db.creditTransaction.findMany({ orderBy: { createdAt: "desc" }, take: 10000, include: { user: { select: { name: true, email: true } } } });
      filename = `jarvis-credits-${new Date().toISOString().slice(0,10)}`;
      const headers = ["ID","User Name","User Email","Type","Amount","Balance","Description","Created At"];
      const rows = txns.map(t => [t.id,(t as any).user?.name,(t as any).user?.email,t.type,Number(t.amount).toFixed(4),Number(t.balance).toFixed(4),t.description,t.createdAt.toISOString()]);
      csvContent = toCSV(headers, rows);
      jsonData = txns.map(t => ({ ...t, amount: Number(t.amount), balance: Number(t.balance) }));

    } else if (type === "conversations") {
      const convs = await db.conversation.findMany({ orderBy: { createdAt: "desc" }, take: 10000, include: { user: { select: { name: true, email: true } }, _count: { select: { messages: true } } } });
      filename = `jarvis-conversations-${new Date().toISOString().slice(0,10)}`;
      const headers = ["ID","User Name","User Email","Title","Model","Messages","Pinned","Archived","Created At"];
      const rows = convs.map(c => [c.id,(c as any).user?.name,(c as any).user?.email,c.title,c.model,(c as any)._count.messages,c.pinned?"Yes":"No",c.archived?"Yes":"No",c.createdAt.toISOString()]);
      csvContent = toCSV(headers, rows);
      jsonData = convs;

    } else if (type === "activity") {
      const logs = await (db as any).activityLog.findMany({ orderBy: { createdAt: "desc" }, take: 10000, include: { user: { select: { name: true, email: true } }, admin: { select: { user: { select: { name: true, email: true } } } } } });
      filename = `jarvis-activity-${new Date().toISOString().slice(0,10)}`;
      const headers = ["ID","Actor Type","User Name","User Email","Admin Name","Action","Target Type","Target ID","Details","IP","Created At"];
      const rows = logs.map((l: any) => [l.id,l.actorType,l.user?.name,l.user?.email,l.admin?.user?.name,l.action,l.targetType,l.targetId,l.details,l.ip,l.createdAt.toISOString()]);
      csvContent = toCSV(headers, rows);
      jsonData = logs;
    } else {
      return NextResponse.json({ error: "Invalid type. Use: users | credits | conversations | activity" }, { status: 400 });
    }

    if (format === "json") {
      return new NextResponse(JSON.stringify(jsonData, null, 2), {
        headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="${filename}.json"` },
      });
    }
    return new NextResponse("\uFEFF" + csvContent, { // BOM for Excel UTF-8
      headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${filename}.csv"` },
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}
