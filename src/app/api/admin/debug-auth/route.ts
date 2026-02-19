import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { cookies } from "next/headers";

export async function GET() {
  let session1 = null;
  try { session1 = await getServerSession(authOptions); } catch (e: any) { session1 = { error: e.message }; }

  let decoded = null;
  try {
    const cookieStore = cookies();
    const tokenCookie = cookieStore.get("__Secure-next-auth.session-token")
      || cookieStore.get("next-auth.session-token");
    if (tokenCookie) {
      const { decode } = await import("next-auth/jwt");
      decoded = await decode({ token: tokenCookie.value, secret: process.env.NEXTAUTH_SECRET || "" });
    }
  } catch (e: any) { decoded = { error: e.message }; }

  const cookieStore = cookies();
  const allCookies = cookieStore.getAll().map(c => c.name);

  return NextResponse.json({ getServerSession: session1, jwtDecode: decoded, cookieNames: allCookies });
}
