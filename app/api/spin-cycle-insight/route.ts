import { z } from "zod";
import { composeSpinCycleInsight } from "@/lib/kairis-ai/engine";
import { createClient } from "@/lib/supabase/server";
import { requireSpinCycleMember } from "@/lib/spin-cycle-access";

export const runtime = "nodejs";
export const maxDuration = 60;

const schema = z.object({
  modelId: z.string().optional(),
  cycleTitle: z.string().optional(),
  situation: z.string().min(1),
  fulfillmentPole: z.string().optional(),
  anxietyPole: z.string().optional(),
  birthName: z.string().optional(),
  birthDate: z.string().optional(),
  birthTime: z.string().optional(),
  birthPlace: z.string().optional(),
  natalProfile: z.string().optional(),
  extraContext: z.string().optional(),
  transitContext: z.string().optional(),
  ephemerisBlock: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const access = await requireSpinCycleMember(supabase, "Spin Cycle AI insight");
    if (!access.ok) {
      return Response.json({ error: access.error }, { status: access.status });
    }

    const body = await req.json().catch(() => ({}));
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Please provide the situation at minimum." }, { status: 400 });
    }

    const insight = composeSpinCycleInsight(parsed.data);
    return Response.json({ insight });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to generate spin insight";
    return Response.json({ error: message }, { status: 500 });
  }
}
