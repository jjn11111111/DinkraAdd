/**
 * Stable UI: fewer motion layers + less parallax churn (fixes jank on Air/low-GPU).
 * Default ON. Set NEXT_PUBLIC_ADINKRAROTA_STABLE_UI=0 to restore full motion.
 */
export function preferStableUi(): boolean {
  return process.env.NEXT_PUBLIC_ADINKRAROTA_STABLE_UI !== "0";
}