/** Angle between neighbouring photographs on the portfolio circle. */
export function orbitStep(count: number) {
  return count > 0 ? 360 / count : 0;
}

/** Section scroll progress from 0 to 1, clamped. */
export function orbitProgress(top: number, height: number, viewport: number) {
  const travel = height - viewport;
  if (travel <= 0) return 0;
  return Math.min(1, Math.max(0, -top / travel));
}

/** Rotation that brings the first photo to the top at 0 and the last one at 1. */
export function orbitRotation(progress: number, count: number) {
  return -progress * Math.max(0, count - 1) * orbitStep(count);
}

/** Photograph currently at the top of the circle. */
export function activeOrbitIndex(progress: number, count: number) {
  if (count <= 0) return 0;
  return Math.min(count - 1, Math.max(0, Math.round(progress * (count - 1))));
}

/** Progress that brings a photograph to the top of the circle. */
export function progressForIndex(index: number, count: number) {
  return count > 1 ? Math.min(1, Math.max(0, index / (count - 1))) : 0;
}

/** Vertical reel geometry: the focused frame is full size; neighbours recede. */
export function reelFrame(offset: number, height: number) {
  const distance = Math.abs(offset);
  const t = Math.min(distance, 1);
  const eased = t * t * (3 - 2 * t);
  return {
    scale: 1 - eased * 0.24,
    y: offset * height * 0.79,
    opacity: Math.max(0, 1 - Math.max(0, distance - 1) / 0.65),
    layer: Math.round(100 - distance * 10),
  };
}

/** Horizontal strip travels only its overflow, never beyond the last frame. */
export function horizontalScrollOffset(progress: number, contentWidth: number, viewportWidth: number) {
  return Math.min(1, Math.max(0, progress)) * Math.max(0, contentWidth - viewportWidth);
}
