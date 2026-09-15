import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { mapAuthErrorMessage } from "@/lib/auth/map-auth-error";
import { isLikelyNetworkAuthError } from "@/lib/auth/map-network-error";
import { getServerAuthCookieOptions } from "@/lib/supabase/auth-cookie-options";
import { getSupabaseConfig } from "@/lib/supabase/env";

export async function POST(request: Request) {
  let body: { email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const email = body.email?.trim().toLowerCase();
  const password = body.password;
  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  const cfg = getSupabaseConfig();
  if (!cfg) {
    return NextResponse.json(
      { error: "Authentication is not configured on this deployment." },
      { status: 503 },
    );
  }

  const cookieStore = await cookies();
  const supabase = createServerClient(cfg.url, cfg.anonKey, {
    cookieOptions: getServerAuthCookieOptions(),
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          cookieStore.set(name, value, options);
        });
      },
    },
  });

  try {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      const message = mapAuthErrorMessage(error.message);
      const code =
        error.message.toLowerCase().includes("email not confirmed") ||
        message.toLowerCase().includes("confirm your email")
          ? "email_not_confirmed"
          : null;
      return NextResponse.json({ error: message, code }, { status: 401 });
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      return NextResponse.json(
        { error: "Sign-in succeeded but the session did not start. Please try again." },
        { status: 500 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err);
    const message = isLikelyNetworkAuthError(raw)
      ? "Cannot reach the authentication server. Check Supabase is active and Vercel env vars match."
      : raw || "Could not sign in.";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
