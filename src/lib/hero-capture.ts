/** Each shutter click reveals exactly one frame, up to four. */
export function nextCapture(count: number): number {
  return Math.min(4, Math.max(0, count) + 1);
}

/** Seconds into the opening at which the photographer clicks. */
export const CLICK_TIMES = [0.75, 1.75, 2.75, 3.75] as const;

/** Seconds from page load until the final hero has settled. */
export const HERO_INTRO_SECONDS = 5;

/** The opening plays once per browser session, and never for visitors who prefer reduced motion. */
export function shouldPlayIntro(seenThisSession: boolean, reducedMotion: boolean): boolean {
  return !seenThisSession && !reducedMotion;
}
