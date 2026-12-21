/** Pure geometry and input rules for the hanging-print gallery. */
export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const boundPrint = (v: number, count: number) => clamp(v, 0, Math.max(0, count - 1));
/** Release page scrolling only when the first/last print has reached the front. */
export const releasePageScroll = (position: number, target: number, delta: number, count: number) =>
  delta < 0 ? target <= 0 && position <= .01 : delta > 0 && target >= count - 1 && position >= count - 1 - .01;
export const smooth = (v: number) => { const t = clamp(v, 0, 1); return t * t * (3 - 2 * t); };
export const wrapPrint = (v: number, count: number) => count > 0 ? ((Math.round(v) % count) + count) % count : 0;
export const shortestPrint = (from: number, to: number, count: number) => from + ((to - from + count * 1.5) % count) - count / 2;
export function wheelPrintDelta(x: number, y: number, mode: number, height: number, spacing: number) {
  return (Math.abs(x) > Math.abs(y) ? x : y) * (mode === 1 ? 33 : mode === 2 ? height : 1) / Math.max(80, spacing);
}
export function releasePrint(target: number, velocity: number) {
  if (Math.abs(velocity) <= .4) return Math.round(target);
  const carried = target + velocity * .3;
  let end = Math.round(carried);
  if ((end - target) * Math.sign(velocity) < .14 * Math.abs(velocity)) end += Math.sign(velocity);
  return end;
}
export const tiltPrint = (start: number, dy: number) => clamp(start + dy * .28 * Math.PI / 180, -78 * Math.PI / 180, 84 * Math.PI / 180);
export function ringScale(w: number, h: number) {
  return w / h <= 1.05 ? Math.min(.46 * h / 504, w / 430) : Math.min(w / 1180, Math.min(.56 * h, Math.max(560, .315 * w)) / 504);
}
export function railPoint(x: number, radius: number, flat: number) {
  const k = (1 - flat) / radius;
  return k < .000001 ? { x, z: radius, angle: 0 } : { x: Math.sin(k * x) / k, z: radius - 2 * Math.sin(k * x / 2) ** 2 / k, angle: k * x };
}
/** Rail radius: on wide screens the ring spreads sideways to about 62% of the width without making prints taller. */
export function ringRadius(w: number, h: number, scale: number) {
  const base = 600 * scale;
  if (w / h <= 1.05) return base;
  const D = h / 2 / Math.tan(Math.PI / 12), half = Math.min(.31 * w, .6 * D);
  return Math.max(base, half * D / (D - half));
}
/** Wheel over a gallery that is not yet filling the screen: null lets the page scroll, a number is the exact scroll that lands the section in place, 0 means it is in place and the ring may turn. A section that slipped up to `reach` past its place is pulled back while photographs remain in the scroll direction (`more`). */
export function alignStep(top: number, px: number, reach = 0, more = false): number | null {
  if (Math.abs(top) <= 1) return 0;
  if (top > 0 && px > 0) return px >= top ? top : null;
  if (top < 0 && px < 0) return px <= top ? top : null;
  return more && px !== 0 && Math.abs(top) <= reach ? top : null;
}
/** Where the ring rests once wheel input pauses: even one slow notch carries on to the next photograph in its direction instead of slipping back. */
export const settleWheel = (target: number, direction: number) =>
  direction > 0 ? Math.ceil(target - .12) : direction < 0 ? Math.floor(target + .12) : Math.round(target);
