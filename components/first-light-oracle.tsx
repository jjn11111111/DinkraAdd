"use client";

import { useCallback, useMemo, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Download, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  CARD_BACK_IMAGE,
  drawCardsWithPolarity,
  type DrawnCard,
} from "@/lib/card-data";
import { getGuidebookEntry } from "@/lib/guidebook-data";
import { composeDailyWisdom } from "@/lib/kairis-ai/engine";
import {
  buildFirstLightEncounterExport,
  downloadFirstLightEncounter,
  FIRST_LIGHT_STANCE_LABELS,
  type FirstLightStance,
} from "@/lib/first-light-encounter";

const STANCES: FirstLightStance[] = ["accept", "challenge", "revise", "unresolved"];

export function FirstLightOracle() {
  const [card, setCard] = useState<DrawnCard | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [stance, setStance] = useState<FirstLightStance | null>(null);
  const [note, setNote] = useState("");
  const [drawing, setDrawing] = useState(false);

  const interpretation = useMemo(
    () => (card ? composeDailyWisdom(card) : ""),
    [card],
  );

  const guidebook = card ? getGuidebookEntry(card.id) : undefined;
  const aspectLabel = card?.polarity === "reversed" ? "Shadow" : "Light";
  const aspectCopy =
    card?.polarity === "reversed"
      ? guidebook?.shadowAspect
      : guidebook?.lightAspect;

  const onDraw = useCallback(() => {
    setDrawing(true);
    setRevealed(false);
    setStance(null);
    setNote("");
    const [drawn] = drawCardsWithPolarity(1);
    setCard(drawn);
    window.setTimeout(() => {
      setRevealed(true);
      setDrawing(false);
    }, 600);
  }, []);

  const onExport = async () => {
    if (!card) return;
    let gatekeeper:
      | Awaited<ReturnType<typeof buildFirstLightEncounterExport>>["gatekeeper"]
      | undefined;
    try {
      const res = await fetch("/api/gate/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          card_id: card.id,
          branch_id: "first-light-lab",
          stance,
        }),
      });
      if (res.ok) {
        const gate = await res.json();
        gatekeeper = {
          diag_verdict: gate.diag_verdict,
          gates_open: gate.gates_open,
          parent_sha256: gate.parent_sha256,
          shores: gate.shores,
          wire: gate.wire,
          card_gate: gate.card_gate,
          glyph_gate: gate.glyph_gate,
          commute_binding_sha: gate.commute_binding_sha,
          hypercube_pilot: gate.hypercube_pilot,
        };
      }
    } catch {
      /* export still allowed without gate bundle */
    }
    downloadFirstLightEncounter(
      buildFirstLightEncounterExport({
        card,
        authoredInterpretation: interpretation,
        stance,
        note,
        gatekeeper,
      }),
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-8 px-4 py-6">
      <p className="text-center text-sm leading-relaxed text-zinc-400">
        One reading · no account · reflections stay yours. Export is local JSON only—deck canon unchanged.
      </p>

      <div className="relative w-full max-w-[220px]">
        {card ? (
          <motion.button
            type="button"
            className="relative aspect-[2/3] w-full overflow-hidden rounded-lg border border-white/10"
            onClick={() => !revealed && setRevealed(true)}
            layout
          >
            <Image
              src={revealed && card.imageUrl ? card.imageUrl : CARD_BACK_IMAGE}
              alt={revealed ? card.name : "Card back"}
              fill
              className="object-cover"
              sizes="220px"
            />
          </motion.button>
        ) : (
          <div className="flex aspect-[2/3] w-full items-center justify-center rounded-lg border border-dashed border-zinc-700 text-xs uppercase tracking-widest text-zinc-600">
            Empty
          </div>
        )}
      </div>

      {!card && (
        <Button type="button" size="lg" onClick={onDraw} disabled={drawing}>
          <Sparkles className="mr-2 h-4 w-4" />
          Draw one card
        </Button>
      )}

      {card && revealed && (
        <div className="w-full space-y-6 text-center">
          <div>
            <h2 className="font-oswald text-2xl font-light tracking-wide text-zinc-100">
              {card.name}
            </h2>
            <p className="mt-1 text-xs uppercase tracking-widest text-cyan-500/80">
              {card.adinkraSymbol} · {aspectLabel}
            </p>
          </div>

          <p className="text-left text-sm leading-relaxed text-zinc-300">{interpretation}</p>
          {aspectCopy && (
            <p className="text-left text-xs leading-relaxed text-zinc-500">{aspectCopy}</p>
          )}

          <motion.div
            className="space-y-3"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p className="text-xs uppercase tracking-widest text-zinc-500">Your stance</p>
            <div className="flex flex-wrap justify-center gap-2">
              {STANCES.map((s) => (
                <Button
                  key={s}
                  type="button"
                  size="sm"
                  variant={stance === s ? "default" : "outline"}
                  onClick={() => setStance(s)}
                >
                  {FIRST_LIGHT_STANCE_LABELS[s]}
                </Button>
              ))}
            </div>
            <Textarea
              placeholder="Optional note (stays in your export)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="min-h-[72px] resize-y bg-black/40 text-sm"
            />
          </motion.div>

          <div className="flex flex-wrap justify-center gap-3">
            <Button type="button" variant="outline" onClick={onDraw}>
              Draw again
            </Button>
            <Button type="button" onClick={onExport}>
              <Download className="mr-2 h-4 w-4" />
              Export encounter
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}