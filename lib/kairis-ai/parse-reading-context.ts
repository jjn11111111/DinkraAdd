/** Parses the structured reading context string from getReadingContext(). */

export interface ParsedCardPosition {
  index: number;
  positionName: string;
  positionDescription: string;
  cardName: string;
  polarity: "light" | "shadow";
  adinkraSymbol: string;
  adinkraMeaning: string;
  fusedInterpretation: string;
  keywords: string[];
  polarityAspect?: string;
  fullDescription?: string;
  inReadings?: string;
  element?: string;
  celestialBody?: string;
}

export interface ParsedReading {
  spreadName: string;
  cardCount: number;
  cards: ParsedCardPosition[];
}

function polarityFromLabel(label: string): "light" | "shadow" {
  return /shadow|reversed/i.test(label) ? "shadow" : "light";
}

function extractField(block: string, label: string): string | undefined {
  const re = new RegExp(`${label}:\\s*([^\\n]+(?:\\n(?!\\w+:)[^\\n]+)*)`, "i");
  const m = block.match(re);
  return m?.[1]?.trim();
}

export function parseReadingContext(context: string): ParsedReading | null {
  if (!context.includes("=== READING CONTEXT ===")) return null;

  const spreadMatch = context.match(/SPREAD:\s*(.+)/);
  const countMatch = context.match(/NUMBER OF CARDS:\s*(\d+)/);
  const spreadName = spreadMatch?.[1]?.trim() ?? "Your Reading";
  const cardCount = countMatch ? parseInt(countMatch[1], 10) : 0;

  const cards: ParsedCardPosition[] = [];
  const positionBlocks = context.split(/--- POSITION \d+:/).slice(1);

  for (let i = 0; i < positionBlocks.length; i++) {
    const block = positionBlocks[i];
    const headerMatch = block.match(/^([^\n-]+)\s*---\s*\n/);
    const positionName = headerMatch?.[1]?.trim() ?? `Position ${i + 1}`;
    const polarityRaw = extractField(block, "POLARITY") ?? "";
    const keywordsRaw =
      extractField(block, "KEYWORDS \\(for this polarity\\)") ?? "";

    cards.push({
      index: i,
      positionName,
      positionDescription:
        extractField(block, "Position Meaning") ?? "General insight",
      cardName: extractField(block, "CARD") ?? "Unknown card",
      polarity: polarityFromLabel(polarityRaw),
      adinkraSymbol: extractField(block, "ADINKRA SYMBOL") ?? "",
      adinkraMeaning:
        extractField(block, "ADINKRA MEANING")?.replace(/^"|"$/g, "") ?? "",
      fusedInterpretation: extractField(block, "FUSED INTERPRETATION") ?? "",
      keywords: keywordsRaw
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean),
      polarityAspect: extractField(block, "POLARITY ASPECT"),
      fullDescription: extractField(block, "FULL DESCRIPTION"),
      inReadings: extractField(block, "IN READINGS"),
      element: extractField(block, "SUIT")?.match(/Element:\s*([^)]+)/)?.[1]?.trim(),
      celestialBody: extractField(block, "CELESTIAL BODY/PLANET"),
    });
  }

  return { spreadName, cardCount: cardCount || cards.length, cards };
}
