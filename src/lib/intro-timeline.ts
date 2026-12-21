/** Timing of the opening sequence, in seconds. Plain data: no React, no three.js. */
export const SHOT_TIMES = [2.6, 3.5, 4.4, 5.3] as const;
export const SHOT_COUNT = SHOT_TIMES.length;
export const PULL_BACK_END = 2.2;
export const FINAL_FLASH_AT = 6.3;
export const INTRO_END = 6.9;

/** How many shutter clicks have happened by time t. */
export function shotsTaken(t: number): number {
  let n = 0;
  for (const s of SHOT_TIMES) if (t >= s) n += 1;
  return n;
}

/** The showreel may start only after every frame of the sequence was shot. */
export function showreelStarts(t: number): boolean {
  return shotsTaken(t) === SHOT_COUNT && t >= FINAL_FLASH_AT;
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => x * x * (3 - 2 * x);

/** Aperture opening, 0 closed to 1 wide open. Snaps shut on every click. */
export function apertureOpening(t: number): number {
  let open = 0.62 * ease(clamp01((t - 0.5) / 1.5));
  for (const s of SHOT_TIMES) {
    const d = t - s;
    if (d >= -0.07 && d < 0.34) {
      const snap = d < 0 ? 1 - (d + 0.07) / 0.07 : ease(clamp01(d / 0.34));
      open *= 0.04 + 0.96 * snap;
    }
  }
  if (t > FINAL_FLASH_AT - 0.5) open += (1 - open) * ease(clamp01((t - (FINAL_FLASH_AT - 0.5)) / 0.5));
  return open;
}

/** Flash strength 0..1 right after each click. */
export function flashLevel(t: number): number {
  let f = 0;
  for (const s of SHOT_TIMES) {
    const d = t - s;
    if (d >= 0 && d < 0.3) f = Math.max(f, 1 - d / 0.3);
  }
  return f;
}
