import { NextResponse } from "next/server";
import { getAdminRecord } from "@/lib/admin";

export async function GET() {
  try {
    const record = await getAdminRecord();
    if (!record) return NextResponse.json({ error: "Not an admin" }, { status: 403 });
    return NextResponse.json({ role: record.role, permissions: record.permissions, userId: record.userId });
  } catch (_e) {
    return NextResponse.json({ error: "Error" }, { status: 500 });
  }
}
