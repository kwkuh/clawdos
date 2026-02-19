import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const ADMIN_EMAILS = ["kuhlaksana@gmail.com"];

export async function isAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.email ? ADMIN_EMAILS.includes(session.user.email) : false;
}

export async function requireAdmin() {
  const admin = await isAdmin();
  if (!admin) throw new Error("Forbidden");
  return true;
}
