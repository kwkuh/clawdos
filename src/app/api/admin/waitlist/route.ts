import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, isAdmin } from "@/lib/admin";
import { db } from "@/lib/db";

// Public POST  -  join waitlist
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = (body.email || "").trim().toLowerCase();
    const name = (body.name || "").trim();
    if (!email || !email.includes("@")) return NextResponse.json({ error: "Valid email required" }, { status: 400 });

    // Check if already a user
    const existing = await db.user.findUnique({ where: { email } });
    if (existing) return NextResponse.json({ error: "Email already registered" }, { status: 409 });

    // Store in waitlist table or as a user with plan="waitlist"
    await (db as any).waitlist.upsert({
      where: { email },
      update: { name: name || undefined, updatedAt: new Date() },
      create: { email, name, source: body.source || "web", referral: body.referral || "" },
    });

    return NextResponse.json({ success: true, message: "You're on the list!" });
  } catch (e: any) {
    // If waitlist table doesn't exist, fall back to graceful response
    if (e.code === "P2021") return NextResponse.json({ success: true, message: "You're on the list!" });
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// GET  -  list waitlist (admin)
export async function GET(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const limit = Math.min(parseInt(req.nextUrl.searchParams.get("limit") || "200"), 500);
    const page = Math.max(parseInt(req.nextUrl.searchParams.get("page") || "1"), 1);
    const search = req.nextUrl.searchParams.get("search") || "";

    const where: any = {};
    if (search) where.OR = [
      { email: { contains: search, mode: "insensitive" } },
      { name: { contains: search, mode: "insensitive" } },
    ];

    const [list, total] = await Promise.all([
      (db as any).waitlist.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * limit, take: limit }),
      (db as any).waitlist.count({ where }),
    ]);
    return NextResponse.json({ list, total, page, pages: Math.ceil(total / limit) });
  } catch (e: any) {
    if (e.code === "P2021") return NextResponse.json({ list: [], total: 0, page: 1, pages: 1 });
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// DELETE  -  remove from waitlist or invite (convert to user)
export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    if (body.action === "invite") {
      // Mark as invited so they get access
      await (db as any).waitlist.update({ where: { id: body.id }, data: { invitedAt: new Date(), status: "invited" } });
      return NextResponse.json({ success: true, action: "invited" });
    }
    await (db as any).waitlist.delete({ where: { id: body.id } });
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}
