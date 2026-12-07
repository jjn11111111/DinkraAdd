import { getBundledFieldBibleSeed } from "@/lib/local-bible/import-seed";
import { NextResponse } from "next/server";

export function GET() {
  const seed = getBundledFieldBibleSeed();
  return NextResponse.json(seed, {
    headers: {
      "Cache-Control": "public, max-age=3600",
    },
  });
}