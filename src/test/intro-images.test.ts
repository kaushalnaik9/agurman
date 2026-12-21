import { describe, expect, it } from "vitest";
import { INTRO_SHOTS } from "@/lib/content";

describe("uploaded opening photos", () => {
  it("uses the four supplied photos in the requested order", () => {
    expect(INTRO_SHOTS.map((photo) => photo.src.split("/").pop())).toEqual([
      "fashion-gold-orange.webp",
      "portrait-veil.webp",
      "swimwear-floral.jpg",
      "swimwear-portrait.jpg",
    ]);
  });
});