import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  STUDIO_COOKIE_NAME,
  isAllAccessCodeConfigured,
  verifyStudioCookieValue,
} from "@/lib/studio-access/cookie";

export async function GET() {
  const jar = await cookies();
  const raw = jar.get(STUDIO_COOKIE_NAME)?.value;
  const studioUnlocked = verifyStudioCookieValue(raw);
  return NextResponse.json({
    studioUnlocked,
    configured: isAllAccessCodeConfigured(),
  });
}