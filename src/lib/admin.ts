import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { cookies } from "next/headers";

const ADMIN_EMAILS = ["kuhlaksana@gmail.com"];

export async function isAdmin(): Promise<boolean> {
  try {
    const session = await getServerSession(authOptions);
    if (session?.user?.email) return ADMIN_EMAILS.includes(session.user.email);
  } catch {}

  try {
    const cookieStore = cookies();
    const tokenCookie = cookieStore.get("jarvis.session-token")
      || cookieStore.get("__Secure-next-auth.session-token") 
      || cookieStore.get("next-auth.session-token");
    if (tokenCookie) {
      const { decode } = await import("next-auth/jwt");
      const decoded = await decode({ token: tokenCookie.value, secret: process.env.NEXTAUTH_SECRET || "" });
      if (decoded?.email) return ADMIN_EMAILS.includes(decoded.email as string);
    }
  } catch {}

  return false;
}

export async function requireAdmin(): Promise<true> {
  if (!(await isAdmin())) throw new Error("Forbidden");
  return true;
}
