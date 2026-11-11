import { allCards } from "@/lib/card-data";
import {
  DEFAULT_MAPPING_SET_ID,
  getCardMapping,
  isProvenanceAdapterEnabled,
  layersUsedForMapping,
} from "@/lib/deck-provenance";
import { parseReadingContext, type ParsedReading } from "./parse-reading-context";

export interface CardTraceSegment {
  kind: string;
  deterministic: boolean;
}

export interface CardReadingTrace {
  card_id?: string;
  card_name: string;
  position_index: number;
  polarity: string;
  mapping_set_id: string;
  mapping_id?: string;
  layers_used: string[];
  segments: CardTraceSegment[];
}

export interface ReadingTraceEnvelope {
  engine_version: "kairis-adinkrarota-0";
  provenance_adapter: boolean;
  mapping_set_id: string;
  spread_type: string;
  cards: CardReadingTrace[];
}

function cardIdFromName(name: string): string | undefined {
  const normalized = name.trim().toLowerCase();
  return allCards.find(
    (c) =>
      c.name.trim().toLowerCase() === normalized ||
      c.id === normalized.replace(/\s+/g, "-"),
  )?.id;
}

export function buildReadingTrace(
  readingContext: string | undefined,
  mappingSetId: string = DEFAULT_MAPPING_SET_ID,
): ReadingTraceEnvelope | null {
  if (!readingContext) return null;
  const parsed: ParsedReading | null = parseReadingContext(readingContext);
  if (!parsed || parsed.cards.length === 0) return null;

  const adapterOn = isProvenanceAdapterEnabled();

  const cards: CardReadingTrace[] = parsed.cards.map((c) => {
    const cardId = cardIdFromName(c.cardName);
    const row = cardId ? getCardMapping(cardId, mappingSetId) : undefined;
    const layers = row
      ? layersUsedForMapping(row)
      : ["adinkra_documented", "adinkra_tarot_synthesis"];

    return {
      card_id: cardId,
      card_name: c.cardName,
      position_index: c.index,
      polarity: c.polarity,
      mapping_set_id: mappingSetId,
      mapping_id: row?.mapping_id,
      layers_used: layers,
      segments: [
        { kind: "position_header", deterministic: true },
        { kind: "symbol_line", deterministic: true },
        { kind: "synthesis_body", deterministic: true },
        ...(c.fullDescription
          ? [{ kind: "guidebook_depth", deterministic: true }]
          : []),
      ],
    };
  });

  return {
    engine_version: "kairis-adinkrarota-0",
    provenance_adapter: adapterOn,
    mapping_set_id: mappingSetId,
    spread_type: parsed.spreadName,
    cards,
  };
}
