import { describe, expect, it } from "vitest";
import { activeOrbitIndex, orbitProgress, orbitRotation, progressForIndex, reelFrame, horizontalScrollOffset } from "@/lib/portfolio-orbit";
import { PORTFOLIO } from "@/lib/content";

describe("portfolio scroll", () => {
  it("moves the photo strip horizontally from its first to its last edge", () => {
    expect(horizontalScrollOffset(0, 3600, 1200)).toBe(0);
    expect(horizontalScrollOffset(0.5, 3600, 1200)).toBe(1200);
    expect(horizontalScrollOffset(1, 3600, 1200)).toBe(2400);
    expect(horizontalScrollOffset(-1, 3600, 1200)).toBe(0);
    expect(horizontalScrollOffset(2, 3600, 1200)).toBe(2400);
    expect(horizontalScrollOffset(1, 600, 1200)).toBe(0);
  });
  it("keeps the focused reel photograph large and its neighbours smaller", () => {
    expect(reelFrame(0, 500)).toEqual({ scale: 1, y: 0, opacity: 1, layer: 100 });
    expect(reelFrame(1, 500)).toEqual({ scale: 0.76, y: 395, opacity: 1, layer: 90 });
    expect(reelFrame(-1, 500).y).toBe(-395);
    expect(reelFrame(2, 500).opacity).toBe(0);
  });
  it("shows the nine uploaded photographs", () => {
    expect(PORTFOLIO).toHaveLength(9);
  });

  it("turns from the first photograph to the last across the section", () => {
    expect(orbitRotation(0, 9)).toBe(-0);
    expect(orbitRotation(1, 9)).toBe(-320);
    expect(activeOrbitIndex(0, 9)).toBe(0);
    expect(activeOrbitIndex(0.5, 9)).toBe(4);
    expect(activeOrbitIndex(1, 9)).toBe(8);
  });

  it("clamps scrolling before and after the section", () => {
    expect(orbitProgress(100, 3000, 800)).toBe(0);
    expect(orbitProgress(-1100, 3000, 800)).toBe(0.5);
    expect(orbitProgress(-5000, 3000, 800)).toBe(1);
  });

  it("finds the scroll position for a chosen photograph", () => {
    expect(progressForIndex(2, 9)).toBe(0.25);
    expect(activeOrbitIndex(progressForIndex(6, 9), 9)).toBe(6);
  });
});
