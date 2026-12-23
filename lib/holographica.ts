/** Parallax / foil / orbit presentation layer (see cenacle ADINKRAROTA-HOLOGRAPHICA-CHARTER-v0). */
export function isHolographicaEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ADINKRAROTA_HOLOGRAPHICA === "1";
}