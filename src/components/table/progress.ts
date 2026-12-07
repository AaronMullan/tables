export type Progress = {
  /** Share of the bar to fill, 0–100. Always finite. */
  percentage: number;
  /** Rating out of five, rounded to one decimal (used for the label). */
  rating: number;
  /** Stars to draw: the rating rounded to the nearest half star. */
  fullStars: number;
  hasHalfStar: boolean;
  emptyStars: number;
};

export const MAX_STARS = 5;

/**
 * Turns a CMS numerator/denominator pair into everything ProgressBar draws.
 * A zero, negative or missing denominator means "no data" and yields an empty
 * bar instead of NaN or Infinity; values outside 0..denominator are clamped.
 */
export function getProgress(
  numerator: number | null | undefined,
  denominator: number | null | undefined
): Progress {
  const num = numerator ?? 0;
  const den = denominator ?? 0;
  const ratio = den > 0 ? Math.min(Math.max(num / den, 0), 1) : 0;

  const rating = Math.round(ratio * MAX_STARS * 10) / 10;
  const halves = Math.round(ratio * MAX_STARS * 2);
  const fullStars = Math.floor(halves / 2);
  const hasHalfStar = halves % 2 === 1;

  return {
    percentage: ratio * 100,
    rating,
    fullStars,
    hasHalfStar,
    emptyStars: MAX_STARS - fullStars - (hasHalfStar ? 1 : 0),
  };
}
