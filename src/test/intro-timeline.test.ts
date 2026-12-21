import { describe, expect, it } from "vitest";
import { FINAL_FLASH_AT, SHOT_TIMES, shotsTaken, showreelStarts } from "@/lib/intro-timeline";

describe("opening sequence", () => {
  it("clicks through four images", () => {
    expect(SHOT_TIMES).toHaveLength(4);
    expect(shotsTaken(0)).toBe(0);
    expect(shotsTaken(SHOT_TIMES[1])).toBe(2);
    expect(shotsTaken(SHOT_TIMES[3])).toBe(4);
  });

  it("plays the video only after the fourth image", () => {
    expect(showreelStarts(SHOT_TIMES[2] + 0.1)).toBe(false);
    expect(showreelStarts(SHOT_TIMES[3] + 0.1)).toBe(false);
    expect(showreelStarts(FINAL_FLASH_AT)).toBe(true);
  });
});
