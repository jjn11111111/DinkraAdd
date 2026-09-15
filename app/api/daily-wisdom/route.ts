import { drawCardsWithPolarity } from "@/lib/card-data";
import { composeDailyWisdom } from "@/lib/kairis-ai/engine";
import { checkRateLimit, clientIpFromRequest } from "@/lib/rate-limit";

export const maxDuration = 30;

const DAILY_WISDOM_LIMIT = 20;
const DAILY_WISDOM_WINDOW_MS = 60 * 60 * 1000;

export async function POST(req: Request) {
  try {
    const ip = clientIpFromRequest(req);
    const { allowed, retryAfterSec } = checkRateLimit(
      `daily-wisdom:${ip}`,
      DAILY_WISDOM_LIMIT,
      DAILY_WISDOM_WINDOW_MS,
    );
    if (!allowed) {
      return Response.json(
        { error: "Too many requests. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(retryAfterSec) },
        },
      );
    }

    const [drawnCard] = drawCardsWithPolarity(1);
    const wisdom = composeDailyWisdom(drawnCard);

    return Response.json({
      card: {
        id: drawnCard.id,
        name: drawnCard.name,
        image: drawnCard.imageUrl || `/images/cards/${drawnCard.id}.jpeg`,
        polarity: drawnCard.polarity,
        adinkraSymbol: drawnCard.adinkraSymbol,
        polarityKeywords: drawnCard.polarityKeywords,
      },
      wisdom,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Daily Wisdom Error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to generate wisdom";
    return Response.json({ error: message }, { status: 500 });
  }
}
