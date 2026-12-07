import { NextResponse } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";
import { isBetterAuthConfigured } from "@/lib/auth/auth-stack";
import { getBetterAuth } from "@/lib/auth/better-auth";

const auth = getBetterAuth();
const handler = auth ? toNextJsHandler(auth) : null;

export async function GET(request: Request) {
  if (!isBetterAuthConfigured() || !handler) {
    return NextResponse.json(
      {
        error:
          "Better Auth is disabled. Set ADINKRAROTA_AUTH_STACK=postgres, DATABASE_URL, and BETTER_AUTH_SECRET.",
      },
      { status: 503 },
    );
  }
  return handler.GET(request);
}

export async function POST(request: Request) {
  if (!isBetterAuthConfigured() || !handler) {
    return NextResponse.json(
      {
        error:
          "Better Auth is disabled. Set ADINKRAROTA_AUTH_STACK=postgres, DATABASE_URL, and BETTER_AUTH_SECRET.",
      },
      { status: 503 },
    );
  }
  return handler.POST(request);
}