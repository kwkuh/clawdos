import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

const INTERNAL_KEY = process.env.INTERNAL_API_KEY || "jarvis-internal";

// Simple email sender via a Resend-compatible API (or disable if not configured)
async function sendEmail(to: string, subject: string, html: string) {
  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) {
    console.log("[notify] No RESEND_API_KEY set, skipping email to:", to);
    return;
  }
  const from = process.env.EMAIL_FROM || "Jarvis.md <noreply@jarvis.md>";
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Authorization": `Bearer ${resendKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, subject, html }),
  });
}

export async function POST(req: NextRequest) {
  const key = req.headers.get("X-Internal-Key");
  if (key !== INTERNAL_KEY) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { type, userId, email, data } = await req.json();

  switch (type) {
    case "low_balance": {
      const html = `
        <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px">
          <h2 style="color:#E23D28;margin-bottom:8px">Low balance warning</h2>
          <p style="color:#666;font-size:15px">
            Your Jarvis.md balance is <strong>$${data.balance}</strong>.
            Top up now to keep your agent running without interruption.
          </p>
          <a href="${data.topUpUrl}" style="display:inline-block;margin-top:20px;padding:12px 24px;background:#E23D28;color:white;text-decoration:none;border-radius:8px;font-weight:600">
            Top up credits
          </a>
          <p style="margin-top:24px;font-size:12px;color:#999">
            You can enable auto top-up in billing settings to never run out.
          </p>
        </div>
      `;
      await sendEmail(email, "Your Jarvis.md credits are running low", html);
      break;
    }
    default:
      return NextResponse.json({ error: "Unknown notification type" }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
