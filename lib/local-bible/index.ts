export type {
  LifeEventWitness,
  LocalBibleProfile,
  TenWorldId,
} from "@/lib/local-bible/types";
export { LOCAL_BIBLE_STORAGE_KEY } from "@/lib/local-bible/types";
export { LIVING_TEN_WORLDS, getWorldDef } from "@/lib/local-bible/ten-worlds";
export {
  inferTenWorldFromText,
  looksLikeLifeEventChat,
  type WorldInference,
} from "@/lib/local-bible/infer-world";
export {
  buildLocalBibleContextBlock,
  exportLocalBibleJson,
  loadLocalBibleProfile,
  recordLifeWitness,
  saveLocalBibleProfile,
} from "@/lib/local-bible/calibration-client";