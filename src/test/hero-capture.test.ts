import { describe, expect, it } from "vitest";
import { CLICK_TIMES, HERO_INTRO_SECONDS, nextCapture, shouldPlayIntro } from "@/lib/hero-capture";

describe("hero shutter", () => {
  it("reveals one photograph per click", () => {
    expect([0, 1, 2, 3].map(nextCapture)).toEqual([1, 2, 3, 4]);
  });
  it("stops after the fourth photograph", () => {
    expect(nextCapture(4)).toBe(4);
  });
  it("clicks four times, 1 to 1.5 seconds apart", () => {
    expect(CLICK_TIMES).toHaveLength(4);
    const gaps = CLICK_TIMES.slice(1).map((t, i) => t - (CLICK_TIMES[i] ?? 0));
    for (const gap of gaps) {
      expect(gap).toBeGreaterThanOrEqual(1);
      expect(gap).toBeLessThanOrEqual(1.5);
    }
  });
  it("finishes the opening in 5 to 7 seconds", () => {
    expect(HERO_INTRO_SECONDS).toBeGreaterThanOrEqual(5);
    expect(HERO_INTRO_SECONDS).toBeLessThanOrEqual(7);
    expect(CLICK_TIMES[3]).toBeLessThan(HERO_INTRO_SECONDS);
  });
  it("plays the opening once per browser session", () => {
    expect(shouldPlayIntro(false, false)).toBe(true);
    expect(shouldPlayIntro(true, false)).toBe(false);
  });
  it("skips the opening for visitors who prefer reduced motion", () => {
    expect(shouldPlayIntro(false, true)).toBe(false);
  });
});
