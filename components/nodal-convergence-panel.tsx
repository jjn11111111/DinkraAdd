"use client";

import nodalPkg from "@/lib/deck-provenance/data/nodal-major-22-first-light-v0.json";
import { VIEWER_EPISTEMIC_LABELS } from "@/lib/site-brand";

interface NodalNode {
  card_id: string;
  conversations: {
    historical: { tarot: { text: string }; adinkra: { symbol: string; text: string } };
    technological: {
      tier: string;
      lens: string | null;
      specificity_note: string;
      anti_retroactive_prophecy: boolean;
    };
    experiential: { light: string | null; shadow: string | null };
  };
  mint: { embodied_in: string; text_role: string };
}

const nodes = (nodalPkg as { nodes: NodalNode[] }).nodes;

export function isNodalUiEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ADINKRAROTA_NODAL_UI === "1";
}

export function NodalConvergencePanel({ cardId }: { cardId: string }) {
  if (!isNodalUiEnabled()) return null;

  const node = nodes.find((n) => n.card_id === cardId);
  if (!node) return null;

  const tech = node.conversations.technological;
  const exp = node.conversations.experiential;

  return (
    <div className="mt-6 space-y-4 border-t border-border pt-4 text-left">
      <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-serif">
        Three conversations · LAB panel
      </p>
      {tech.lens && (
        <div className="rounded-lg border border-dashed border-primary/40 p-3 bg-primary/5">
          <h4 className="text-xs uppercase tracking-widest text-primary mb-1">
            Technological · {tech.tier.split("·")[0].trim()}
          </h4>
          <p className="text-sm font-serif text-foreground/90">{tech.lens}</p>
          {tech.anti_retroactive_prophecy && (
            <p className="text-[11px] text-muted-foreground mt-2 italic">
              Not a claim that traditional Adinkra anticipated modern AI.
            </p>
          )}
        </div>
      )}
      {!tech.lens && (
        <p className="text-xs text-muted-foreground font-serif italic">
          {tech.specificity_note}
        </p>
      )}
      {(exp.light || exp.shadow) && (
        <div className="grid sm:grid-cols-2 gap-3">
          {exp.light && (
            <div>
              <h4 className="text-xs uppercase text-primary mb-1">
                {VIEWER_EPISTEMIC_LABELS.experientialLight}
              </h4>
              <p className="text-sm font-serif text-muted-foreground">{exp.light}</p>
            </div>
          )}
          {exp.shadow && (
            <div>
              <h4 className="text-xs uppercase text-primary mb-1">
                {VIEWER_EPISTEMIC_LABELS.experientialShadow}
              </h4>
              <p className="text-sm font-serif text-muted-foreground">{exp.shadow}</p>
            </div>
          )}
        </div>
      )}
      <p className="text-[11px] text-muted-foreground font-serif">
        Mint: {node.mint.embodied_in} — {node.mint.text_role}
      </p>
    </div>
  );
}
