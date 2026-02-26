import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.error("[CLIENT-ERROR]", JSON.stringify(body, null, 2));
    return NextResponse.json({ ok: true });
  } catch (_e) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
