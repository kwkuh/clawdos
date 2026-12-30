import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

export type AdminRole = "super_admin" | "admin";

export const ALL_PERMISSIONS = [
  "users",
  "credits",
  "billing",
  "conversations",
  "models",
  "providers",
  "system",
  "logs",
  "analytics",
  "settings",
  "channels",
  "integrations",
  "security",
  "prompts",
  "skills",
] as const;

export type AdminPermission = typeof ALL_PERMISSIONS[number];

// Resolve userId from session (server-side)
async function getSessionUserId(): Promise<string | null> {
  try {
    const session = await getServerSession(authOptions);
    if ((session?.user as any)?.id) return (session!.user as any).id;
    if (session?.user?.email) {
      const user = await db.user.findUnique({
        where: { email: session!.user!.email },
        select: { id: true },
      });
      return user?.id ?? null;
    }
  } catch (_e) {}

  try {
    const cookieStore = cookies();
    const tokenCookie =
      cookieStore.get("clawdos.session-token") ||
      cookieStore.get("__Secure-next-auth.session-token") ||
      cookieStore.get("next-auth.session-token");
    if (tokenCookie) {
      const { decode } = await import("next-auth/jwt");
      const decoded = await decode({
        token: tokenCookie.value,
        secret: process.env.NEXTAUTH_SECRET || "",
      });
      if (decoded?.email) {
        const user = await db.user.findUnique({
          where: { email: decoded.email as string },
          select: { id: true },
        });
        return user?.id ?? null;
      }
    }
  } catch (_e) {}
  return null;
}

// Get full admin record for current session user
export async function getAdminRecord(): Promise<{
  role: AdminRole;
  permissions: AdminPermission[];
  userId: string;
} | null> {
  const userId = await getSessionUserId();
  if (!userId) return null;

  const record = await db.adminUser.findUnique({
    where: { userId },
    select: { role: true, permissions: true, userId: true },
  });
  if (!record) return null;

  return {
    userId: record.userId,
    role: record.role as AdminRole,
    permissions: (record.permissions as string[]) as AdminPermission[],
  };
}

// Returns true if current user is any admin (super or legular)
export async function isAdmin(): Promise<boolean> {
  const record = await getAdminRecord();
  return !!record;
}

// Returns true only if super_admin
export async function isSuperAdmin(): Promise<boolean> {
  const record = await getAdminRecord();
  return record?.role === "super_admin";
}

// Throws Forbidden if not any admin
export async function requireAdmin(
  permission?: AdminPermission
): Promise<{ role: AdminRole; permissions: AdminPermission[]; userId: string }> {
  const record = await getAdminRecord();
  if (!record) throw new Error("Forbidden");

  // super_admin bypasses all permission checks
  if (record.role === "super_admin") return record;

  // Regular admin: check specific permission if required
  if (permission && !record.permissions.includes(permission)) {
    throw new Error("Forbidden");
  }
  return record;
}

// Throws Forbidden if not super_admin
export async function requireSuperAdmin(): Promise<{ userId: string }> {
  const record = await getAdminRecord();
  if (!record || record.role !== "super_admin") throw new Error("Forbidden");
  return { userId: record.userId };
}

// Check permission (used in UI checks)
export function hasPermission(
  record: { role: AdminRole; permissions: AdminPermission[] },
  permission: AdminPermission
): boolean {
  if (record.role === "super_admin") return true;
  return record.permissions.includes(permission);
}
