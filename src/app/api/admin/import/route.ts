import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    if (line[i] === '"') {
      if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (line[i] === "," && !inQuotes) { result.push(cur); cur = ""; }
    else cur += line[i];
  }
  result.push(cur);
  return result;
}

function parseCSV(text: string): Record<string, string>[] {
  const lines = text.trim().split("\n").map(l => l.trim()).filter(Boolean);
  if (lines.length < 2) return [];
  const headers = parseCSVLine(lines[0]);
  return lines.slice(1).map(line => {
    const vals = parseCSVLine(line);
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => { obj[h.toLowerCase().replace(/[^a-z0-9]/g, "_")] = vals[i] ?? ""; });
    return obj;
  });
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const contentType = req.headers.get("content-type") || "";
    let rows: Record<string, any>[] = [];

    if (contentType.includes("application/json")) {
      const body = await req.json();
      rows = Array.isArray(body) ? body : body.rows || [];
    } else {
      const text = await req.text();
      rows = parseCSV(text);
    }

    if (!rows.length) return NextResponse.json({ error: "No data to import" }, { status: 400 });

    const results = { created: 0, updated: 0, skipped: 0, errors: [] as string[] };

    for (const row of rows) {
      const email = (row.email || row.Email || "").trim().toLowerCase();
      if (!email || !email.includes("@")) { results.skipped++; continue; }
      try {
        const existing = await db.user.findUnique({ where: { email } });
        const data: any = {};
        if (row.name || row.Name) data.name = (row.name || row.Name).trim();
        if (row.plan || row.Plan) { const p = (row.plan || row.Plan).toLowerCase(); if (["trial","claw","claw_pro","claw_team"].includes(p)) data.plan = p; }
        if (row.credit_balance || row["credit balance"] || row["Credit Balance"]) { const v = parseFloat(row.credit_balance || row["credit balance"] || row["Credit Balance"]); if (!isNaN(v) && v >= 0) data.creditBalance = v; }
        if (row.suspended || row.Suspended) data.suspended = ["yes","true","1"].includes(String(row.suspended || row.Suspended).toLowerCase());
        if (row.trial_messages_limit || row["trial limit"] || row["Trial Limit"]) { const v = parseInt(row.trial_messages_limit || row["trial limit"] || row["Trial Limit"]); if (!isNaN(v)) data.trialMessagesLimit = v; }

        if (existing) {
          if (Object.keys(data).length > 0) { await db.user.update({ where: { email }, data }); results.updated++; }
          else results.skipped++;
        } else {
          await db.user.create({ data: { email, name: data.name || email.split("@")[0], plan: data.plan || "trial", creditBalance: data.creditBalance ?? 0, trialMessagesLimit: data.trialMessagesLimit ?? 0, suspended: data.suspended ?? false } });
          results.created++;
        }
      } catch (e: any) { results.errors.push(`${email}: ${e.message}`); }
    }

    return NextResponse.json({
      success: true, total: rows.length, ...results,
      message: `Created ${results.created}, updated ${results.updated}, skipped ${results.skipped}` + (results.errors.length ? `, ${results.errors.length} error(s)` : ""),
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}
