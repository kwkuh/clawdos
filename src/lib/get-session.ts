import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { cookies } from "next/headers";

export async function getSession() {
  try {
    const session = await getServerSession(authOptions);
    if (session?.user) return session;
  } catch {}

  try {
    const cookieStore = cookies();
    const tokenCookie = cookieStore.get("__Secure-next-auth.session-token")
      || cookieStore.get("next-auth.session-token");
    if (tokenCookie) {
      const { decode } = await import("next-auth/jwt");
      const decoded = await decode({ token: tokenCookie.value, secret: process.env.NEXTAUTH_SECRET || "" });
      if (decoded) {
        return {
          user: { id: decoded.id as string, email: decoded.email as string, name: decoded.name as string },
          expires: new Date(((decoded.exp as number) || 0) * 1000).toISOString(),
        };
      }
    }
  } catch {}
  return null;
}
