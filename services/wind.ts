/**
 * Occasional gusts of wind. Every ~32s a gust swells for a few seconds and fades.
 * gust(t) is 0 when calm and 1 at the peak; t is the three.js clock time in seconds.
 */
const PERIOD = 32, LEN = 7, OFFSET = 9;
export function gust(t: number): number {
  const p = ((t + OFFSET) % PERIOD);
  if (p > LEN) return 0;
  const x = p / LEN; // 0..1 over the gust: rise quickly, fade slowly
  return Math.pow(Math.sin(Math.PI * Math.pow(x, 0.6)), 2);
}
/** Quick leaf flutter that only shows during a gust. */
export const flutter = (t: number, phase: number) => gust(t) * Math.sin(t * 11 + phase);
