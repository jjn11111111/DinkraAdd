import manifestJson from "@/lib/adinkra-gate/data/primary-78-manifest.json";

export type MappingRow = {
  card_id: string;
  tarot_name: string;
  adinkra_symbol: string;
  mapping_set_id: string;
  face_sha256: string;
};

type ManifestCard = {
  id: string;
  tarot_name: string;
  adinkra_symbol: string;
  mapping_set_id: string;
  face_sha256: string;
};

type Primary78Manifest = {
  product_head_sha256: string;
  cards: ManifestCard[];
};

const manifest = manifestJson as Primary78Manifest;

const byId = new Map<string, MappingRow>(
  manifest.cards.map((c) => [
    c.id,
    {
      card_id: c.id,
      tarot_name: c.tarot_name,
      adinkra_symbol: c.adinkra_symbol,
      mapping_set_id: c.mapping_set_id,
      face_sha256: c.face_sha256,
    },
  ]),
);

export function defaultParentSha256(): string {
  return (
    process.env.ADINKRAROTA_PARENT_SHA256 ??
    process.env.ZYGOTE_PARENT_SHA256 ??
    manifest.product_head_sha256 ??
    "84cecc0fe94b3ede314b7812d3e393b3de7baeda"
  );
}

export function getMappingRow(cardId: string): MappingRow | undefined {
  return byId.get(cardId);
}

export function listMappingRows(): MappingRow[] {
  return [...byId.values()];
}

export const PRIMARY78_PRODUCT_HEAD = manifest.product_head_sha256;