import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import {
  SUPABASE_HTML_RESPONSE_MESSAGE,
  isSupabaseHtmlResponseError,
} from "@/lib/auth/map-network-error";
import { getSupabaseConfig, normalizeSupabaseProjectUrl } from "@/lib/supabase/env";
import { getBaseUrl } from "@/lib/site-config";

function networkMessage(): string {
  return (
    "Cannot reach the authentication server. Your Supabase project may be paused, " +
    "deleted, or the NEXT_PUBLIC_SUPABASE_URL in Vercel may be wrong. " +
    "Check Supabase Dashboard → Project Settings → API, then update Vercel env vars and redeploy."
  );
}

async function supabaseAuthHostServesJson(
  projectOrigin: string,
  anonKey: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const res = await fetch(`${projectOrigin}/auth/v1/settings`, {
      headers: { apikey: anonKey, Accept: "application/json" },
      signal: AbortSignal.timeout(12_000),
    });
    const contentType = res.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) {
      const peek = (await res.text()).slice(0, 80).toLowerCase();
      if (peek.includes("<!doctype") || peek.includes("<html")) {
        return { ok: false, error: SUPABASE_HTML_RESPONSE_MESSAGE };
      }
      return {
        ok: false,
        error:
          "Supabase auth host did not return JSON. Check NEXT_PUBLIC_SUPABASE_URL in Vercel (must be *.supabase.co).",
      };
    }
    return { ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { ok: false, error: message };
  }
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

  const probe = await supabaseAuthHostServesJson(normalized, cfg.anonKey);
  if (!probe.ok) {
    const mapped = isSupabaseHtmlResponseError(probe.error)
      ? SUPABASE_HTML_RESPONSE_MESSAGE
      : probe.error;
    if (/failed to fetch|fetch failed|ENOTFOUND|ECONNREFUSED|network/i.test(mapped)) {
      return NextResponse.json({ error: networkMessage() }, { status: 503 });
    }
    return NextResponse.json({ error: mapped }, { status: 503 });
  }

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
      const msg = isSupabaseHtmlResponseError(error.message)
        ? SUPABASE_HTML_RESPONSE_MESSAGE
        : error.message;
      return NextResponse.json({ error: msg, code: error.code ?? null }, { status: 400 });
    }

    return NextResponse.json({ ok: true, redirectTo });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (isSupabaseHtmlResponseError(message)) {
      return NextResponse.json({ error: SUPABASE_HTML_RESPONSE_MESSAGE }, { status: 503 });
    }
    if (/failed to fetch|fetch failed|ENOTFOUND|ECONNREFUSED|network/i.test(message)) {
      return NextResponse.json({ error: networkMessage() }, { status: 503 });
    }
    return NextResponse.json({ error: message || "Unexpected error sending reset email." }, { status: 500 });
  }
}