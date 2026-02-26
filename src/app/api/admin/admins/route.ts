import { NextRequest, NextResponse } from "next/server";
import { requireSuperAdmin, ALL_PERMISSIONS } from "@/lib/admin";
import { db } from "@/lib/db";

// GET  -  list all admins
export async function GET() {
  try {
    await requireSuperAdmin();
    const admins = await db.adminUser.findMany({
      orderBy: { createdAt: "asc" },
      include: {
        user: {
          select: { id: true, name: true, email: true, image: true, createdAt: true, plan: true },
        },
      },
    });
    return NextResponse.json({ admins });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

// POST  -  add a new admin by email
export async function POST(req: NextRequest) {
  try {
    const caller = await requireSuperAdmin();
    const { email, role, permissions } = await req.json();

    if (!email) return NextResponse.json({ error: "email required" }, { status: 400 });

    const validRole = role === "super_admin" ? "super_admin" : "admin";
    const validPerms = Array.isArray(permissions)
      ? permissions.filter((p: string) => (ALL_PERMISSIONS as readonly string[]).includes(p))
      : [];

    // Find or validate user
    const user = await db.user.findUnique({ where: { email } });
    if (!user) return NextResponse.json({ error: "No user found with that email" }, { status: 404 });

    // Check if already admin
    const existing = await db.adminUser.findUnique({ where: { userId: user.id } });
    if (existing) return NextResponse.json({ error: "User is already an admin" }, { status: 409 });

    const admin = await db.adminUser.create({
      data: {
        userId: user.id,
        role: validRole,
        permissions: validPerms,
        addedBy: caller.userId,
      },
      include: {
        user: { select: { id: true, name: true, email: true, image: true } },
      },
    });

    return NextResponse.json({ success: true, admin });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

// PATCH  -  update role or permissions
export async function PATCH(req: NextRequest) {
  try {
    const caller = await requireSuperAdmin();
    const { adminUserId, role, permissions } = await req.json();

    if (!adminUserId) return NextResponse.json({ error: "adminUserId required" }, { status: 400 });

    // Can't demote yourself
    const target = await db.adminUser.findUnique({ where: { id: adminUserId } });
    if (!target) return NextResponse.json({ error: "Admin not found" }, { status: 404 });
    if (target.userId === caller.userId) {
      return NextResponse.json({ error: "Cannot modify your own admin record" }, { status: 400 });
    }

    const data: any = {};
    if (role !== undefined) data.role = role === "super_admin" ? "super_admin" : "admin";
    if (permissions !== undefined) {
      data.permissions = Array.isArray(permissions)
        ? permissions.filter((p: string) => (ALL_PERMISSIONS as readonly string[]).includes(p))
        : [];
    }

    const updated = await db.adminUser.update({
      where: { id: adminUserId },
      data,
      include: {
        user: { select: { id: true, name: true, email: true, image: true } },
      },
    });

    return NextResponse.json({ success: true, admin: updated });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}

// DELETE  -  remove admin access
export async function DELETE(req: NextRequest) {
  try {
    const caller = await requireSuperAdmin();
    const { adminUserId } = await req.json();

    if (!adminUserId) return NextResponse.json({ error: "adminUserId required" }, { status: 400 });

    const target = await db.adminUser.findUnique({ where: { id: adminUserId } });
    if (!target) return NextResponse.json({ error: "Admin not found" }, { status: 404 });
    if (target.userId === caller.userId) {
      return NextResponse.json({ error: "Cannot remove yourself as admin" }, { status: 400 });
    }

    await db.adminUser.delete({ where: { id: adminUserId } });
    return NextResponse.json({ success: true, message: "Admin access revoked" });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: e.message === "Forbidden" ? 403 : 500 });
  }
}
