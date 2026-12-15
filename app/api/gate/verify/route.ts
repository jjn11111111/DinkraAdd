import { NextResponse } from "next/server";
import { verifyGate, type GateVerifyRequest } from "@/lib/adinkra-gate/verify";

export async function POST(req: Request) {
  let body: GateVerifyRequest;
  try {
    body = (await req.json()) as GateVerifyRequest;
  } catch {
    return NextResponse.json(
      { error: "invalid JSON body", schema: "ADINKRAROTA_GATE_VERIFY/0" },
      { status: 400 },
    );
  }

  if (!body?.card_id || !body?.branch_id) {
    return NextResponse.json(
      {
        error: "card_id and branch_id required",
        schema: "ADINKRAROTA_GATE_VERIFY/0",
      },
      { status: 400 },
    );
  }

  const result = verifyGate(body);
  const status = result.error === "unknown card_id" ? 404 : 200;
  return NextResponse.json(result, { status });
}