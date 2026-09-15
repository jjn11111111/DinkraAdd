/** KaiRis AI models — client-safe labels and ids (no external API keys required). */

export const KAIRIS_MODELS = [
  {
    id: "kairis/depth",
    name: "KaiRis Depth",
    description:
      "Full spread synthesis — position-by-position weaving of Tarot and Adinkra wisdom",
  },
  {
    id: "kairis/swift",
    name: "KaiRis Swift",
    description:
      "Concise insight — distilled themes and one clear contemplation",
  },
] as const;

export type KairisModelId = (typeof KAIRIS_MODELS)[number]["id"];

export const DEFAULT_KAIRIS_MODEL_ID: KairisModelId = KAIRIS_MODELS[0].id;

const VALID_IDS = new Set<string>(KAIRIS_MODELS.map((m) => m.id));

const LEGACY_MODEL_MAP: Record<string, KairisModelId> = {
  "groq/llama-3.3-70b-versatile": "kairis/depth",
  "groq/mixtral-8x7b-32768": "kairis/swift",
};

export function resolveKairisModelId(
  appModelId: string | undefined,
): KairisModelId {
  if (appModelId && VALID_IDS.has(appModelId)) {
    return appModelId as KairisModelId;
  }
  if (appModelId && LEGACY_MODEL_MAP[appModelId]) {
    return LEGACY_MODEL_MAP[appModelId];
  }
  return DEFAULT_KAIRIS_MODEL_ID;
}

export function isDepthModel(modelId: string | undefined): boolean {
  return resolveKairisModelId(modelId) === "kairis/depth";
}

export const KAIRIS_PROVIDER_LABEL = "KaiRis Collaborator";

export const KAIRIS_UNAVAILABLE_HINT =
  "The KaiRis reading engine could not respond. Try again in a moment.";
