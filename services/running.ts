/**
 * A short jog around the island. The character runs a loop near the beach on its own while `active`;
 * tapping the stick or the ground steers for a moment, then the loop picks up again.
 */
export const RUN_SECONDS = 60;
export const RUN_REWARD = { rest: 12, shells: 2 };
/** One game unit of the island reads as about 3 m on the finisher card. */
export const RUN_METERS_PER_UNIT = 3;
export const runSession = { active: false, start: 0, until: 0, meters: 0, path: [] as Array<[number, number]>, lastSample: 0 };

/** Called every frame while jogging: keeps a point roughly every 0.35 s for the course line. */
export function sampleRun(x: number, z: number, now: number) {
  if (now - runSession.lastSample < 350) return;
  runSession.lastSample = now;
  runSession.path.push([Math.round(x * 10) / 10, Math.round(z * 10) / 10]);
}
