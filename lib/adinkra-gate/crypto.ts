import { createHash } from "crypto";

export function sha256Bytes(data: string | Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

export function sha256Canonical(obj: unknown): string {
  const payload = JSON.stringify(sortDeep(obj));
  return sha256Bytes(payload);
}

function sortDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortDeep);
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).sort(([a], [b]) =>
      a.localeCompare(b),
    );
    return Object.fromEntries(entries.map(([k, v]) => [k, sortDeep(v)]));
  }
  return value;
}