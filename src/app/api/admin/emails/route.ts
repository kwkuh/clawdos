import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const plans = req.nextUrl.searchParams.get("plans") || "";
    const where: any = { suspended: false };
    if (plans) where.plan = { in: plans.split(",").map(p => p.trim()) };
    const users = await db.user.findMany({
      where,
      select: { id: true, email: true, name: true, plan: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ users, total: users.length });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const { subject, html, text, targetPlans, testEmail } = body;

    if (!subject || (!html && !text)) return NextResponse.json({ error: "subject and html/text required" }, { status: 400 });

    const RESEND_API_KEY = process.env.RESEND_API_KEY;
    if (!RESEND_API_KEY) return NextResponse.json({ error: "RESEND_API_KEY not configured" }, { status: 503 });

    // Test send
    if (testEmail) {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: process.env.EMAIL_FROM || "noreply@clawdos.com", to: [testEmail], subject: `[TEST] ${subject}`, html, text }),
      });
      const data = await r.json();
      return NextResponse.json({ success: r.ok, data, test: true });
    }

    // Broadcast
    const where: any = { suspended: false };
    if (targetPlans?.length) where.plan = { in: targetPlans };
    const users = await db.user.findMany({ where, select: { email: true, name: true } });
    if (!users.length) return NextResponse.json({ error: "No recipients found", sent: 0 }, { status: 400 });

    let sent = 0;
    let errors: string[] = [];

    // Send in batches of 50 via Resend batch API
    const batchSize = 50;
    for (let i = 0; i < users.length; i += batchSize) {
      const batch = users.slice(i, i + batchSize);
      try {
        const batchPayload = batch.map(u => ({
          from: process.env.EMAIL_FROM || "noreply@clawdos.com",
          to: [u.email],
          subject,
          html: html?.replace(/\{\{name\}\}/g, u.name || u.email.split("@")[0]),
          text: text?.replace(/\{\{name\}\}/g, u.name || u.email.split("@")[0]),
        }));
        const r = await fetch("https://api.resend.com/emails/batch", {
          method: "POST",
          headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify(batchPayload),
        });
        if (r.ok) sent += batch.length;
        else { const err = await r.json(); errors.push(`Batch ${i/batchSize+1}: ${JSON.stringify(err)}`); }
      } catch (e: any) { errors.push(e.message); }
    }

    return NextResponse.json({
      success: errors.length === 0,
      sent,
      total: users.length,
      errors: errors.slice(0, 5),
      message: `Sent to ${sent}/${users.length} users`,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}
