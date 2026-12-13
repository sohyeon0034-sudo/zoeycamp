/**
 * A short jog around the island. The character runs a loop near the beach on its own while `active`;
 * tapping the stick or the ground steers for a moment, then the loop picks up again.
 */
export const RUN_SECONDS = 60;
export const RUN_REWARD = { rest: 12, shells: 2 };
export const runSession = { active: false, start: 0, until: 0, meters: 0 };
