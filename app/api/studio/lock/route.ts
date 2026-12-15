import { NextResponse } from "next/server";
import { STUDIO_COOKIE_NAME } from "@/lib/studio-access/cookie";

export async function POST() {
  const res = NextResponse.json({ ok: true, studioUnlocked: false });
  res.cookies.set(STUDIO_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}