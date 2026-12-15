import { NextResponse } from "next/server";
import {
  STUDIO_COOKIE_NAME,
  isAllAccessCodeConfigured,
  mintStudioCookieValue,
  verifyAllAccessCode,
} from "@/lib/studio-access/cookie";

export async function POST(req: Request) {
  if (!isAllAccessCodeConfigured()) {
    return NextResponse.json(
      { ok: false, error: "Studio all-access is not configured on this deployment." },
      { status: 503 },
    );
  }

  let code = "";
  try {
    const body = (await req.json()) as { code?: string };
    code = typeof body.code === "string" ? body.code : "";
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  if (!verifyAllAccessCode(code)) {
    return NextResponse.json({ ok: false, error: "That code did not match." }, { status: 401 });
  }

  const token = mintStudioCookieValue();
  if (!token) {
    return NextResponse.json(
      { ok: false, error: "Could not mint studio session (server secret missing)." },
      { status: 503 },
    );
  }

  const res = NextResponse.json({ ok: true, studioUnlocked: true });
  res.cookies.set(STUDIO_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
  return res;
}