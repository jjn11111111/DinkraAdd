import { createHmac, timingSafeEqual } from "crypto";

export const STUDIO_COOKIE_NAME = "adinkra_studio_access";

const NINETY_DAYS_SEC = 60 * 60 * 24 * 90;

function hmacSecret(): string | null {
  const secret =
    process.env.ADINKRAROTA_STUDIO_HMAC_SECRET?.trim() ||
    process.env.ADINKRAROTA_ALL_ACCESS_CODE?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return secret || null;
}

export function isAllAccessCodeConfigured(): boolean {
  return Boolean(process.env.ADINKRAROTA_ALL_ACCESS_CODE?.trim());
}

export function verifyAllAccessCode(input: string): boolean {
  const expected = process.env.ADINKRAROTA_ALL_ACCESS_CODE?.trim();
  if (!expected || !input) return false;
  const a = Buffer.from(input.trim());
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  try {
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function mintStudioCookieValue(): string | null {
  const secret = hmacSecret();
  if (!secret) return null;
  const exp = Math.floor(Date.now() / 1000) + NINETY_DAYS_SEC;
  const payload = `unlocked:${exp}`;
  const sig = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyStudioCookieValue(value: string | undefined | null): boolean {
  if (!value) return false;
  const secret = hmacSecret();
  if (!secret) return false;
  const dot = value.lastIndexOf(".");
  if (dot < 0) return false;
  const payload = value.slice(0, dot);
  const sig = value.slice(dot + 1);
  if (!payload.startsWith("unlocked:")) return false;
  const exp = Number.parseInt(payload.slice("unlocked:".length), 10);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  const expected = createHmac("sha256", secret).update(payload).digest("base64url");
  try {
    return timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch {
    return false;
  }
}