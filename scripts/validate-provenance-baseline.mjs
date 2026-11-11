#!/usr/bin/env node
/** Run from DinkraAdd root. Validates snapshot ↔ lib/card-data ids. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const snap = JSON.parse(
  fs.readFileSync(
    path.join(root, "lib/deck-provenance/data/deck-snapshot-v0.json"),
    "utf8",
  ),
);
const cardTs = fs.readFileSync(path.join(root, "lib/card-data.ts"), "utf8");
const ids = [...cardTs.matchAll(/id:\s*"([^"]+)"/g)].map((m) => m[1]);
const s = new Set(snap.cards.map((c) => c.id));
const l = new Set(ids);
const missing = [...l].filter((x) => !s.has(x));
const extra = [...s].filter((x) => !l.has(x));
if (missing.length || extra.length || snap.cards.length !== 78) {
  console.error("FAIL", { missing, extra, count: snap.cards.length });
  process.exit(1);
}
console.log("OK · 78 cards · baseline aligned");
process.exit(0);
