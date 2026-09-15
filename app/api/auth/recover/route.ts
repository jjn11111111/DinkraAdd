import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig, normalizeSupabaseProjectUrl } from "@/lib/supabase/env";
import { getBaseUrl } from "@/lib/site-config";

function networkMessage(): string {
  return (
    "Cannot reach the authentication server. Your Supabase project may be paused, " +
    "deleted, or the NEXT_PUBLIC_SUPABASE_URL in Vercel may be wrong. " +
    "Check Supabase Dashboard → Project Settings → API, then update Vercel env vars and redeploy."
  );
}

export async function POST(request: Request) {
  let body: { email?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const email = body.email?.trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "A valid email is required." }, { status: 400 });
  }

  const cfg = getSupabaseConfig();
  if (!cfg) {
    return NextResponse.json(
      { error: "Authentication is not configured on this deployment." },
      { status: 503 },
    );
  }

  const normalized = normalizeSupabaseProjectUrl(cfg.url);
  if (!normalized) {
    return NextResponse.json(
      { error: "Supabase URL is misconfigured (expected https://xxx.supabase.co)." },
      { status: 503 },
    );
  }

  const base = getBaseUrl().replace(/\/$/, "");
  const redirectTo = `${base}/auth/callback?next=${encodeURIComponent("/auth/update-password")}`;

  try {
    const supabase = createClient(normalized, cfg.anonKey, {
      auth: {
        flowType: "implicit",
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });

    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
    if (error) {
      return NextResponse.json({ error: error.message, code: error.code ?? null }, { status: 400 });
    }

    return NextResponse.json({ ok: true, redirectTo });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (/failed to fetch|fetch failed|ENOTFOUND|ECONNREFUSED|network/i.test(message)) {
      return NextResponse.json({ error: networkMessage() }, { status: 503 });
    }
    return NextResponse.json({ error: message || "Unexpected error sending reset email." }, { status: 500 });
  }
}
