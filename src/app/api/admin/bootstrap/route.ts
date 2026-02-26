/**
 * One-time super_admin bootstrap.
 * Usable only when NO AdminUser rows exist at all (fresh install).
 * After the first admin is created, this endpoint returns 403 permanently.
 */
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

const SUPER_ADMIN_EMAIL = process.env.SUPER_ADMIN_EMAIL || "kuhlaksana@gmail.com";

export async function POST() {
  try {
    // Only allow if zero admins exist (prevents abuse after setup)
    const existingCount = await db.adminUser.count();
    if (existingCount > 0) {
      return NextResponse.json({ error: "Admin already bootstrapped" }, { status: 403 });
    }

    // Must be logged in
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Login first, then call this endpoint" }, { status: 401 });
    }

    // Only the designated super_admin email can bootstrap
    if (session.user.email !== SUPER_ADMIN_EMAIL) {
      return NextResponse.json(
        { error: `Only ${SUPER_ADMIN_EMAIL} can bootstrap super_admin` },
        { status: 403 }
      );
    }

    const user = await db.user.findUnique({ where: { email: session.user.email } });
    if (!user) {
      return NextResponse.json({ error: "User account not found  -  register first" }, { status: 404 });
    }

    await db.adminUser.create({
      data: {
        userId: user.id,
        role: "super_admin",
        permissions: [],
        addedBy: null,
      },
    });

    return NextResponse.json({ success: true, message: "super_admin created for " + session.user.email });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// Convenience GET  -  shows current bootstrap status
export async function GET() {
  try {
    const count = await db.adminUser.count();
    if (count > 0) {
      return NextResponse.json({ bootstrapped: true, admins: count });
    }
    const session = await getServerSession(authOptions);
    return NextResponse.json({
      bootstrapped: false,
      message: "No admins exist. POST to this endpoint while logged in as the super_admin email.",
      loggedInAs: session?.user?.email || null,
      superAdminEmail: process.env.SUPER_ADMIN_EMAIL || "kuhlaksana@gmail.com",
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
