import { describe, expect, it } from 'vitest';
import { boundPrint, releasePageScroll, wrapPrint, shortestPrint, wheelPrintDelta, releasePrint, tiltPrint, railPoint, ringScale, ringRadius, alignStep, settleWheel } from '@/lib/print-ring';
describe('hanging print interaction rules',()=>{
 it('keeps wheel, arrow and drag targets within the first and last photographs',()=>{expect(boundPrint(9,9)).toBe(8);expect(boundPrint(-1,9)).toBe(0);expect(boundPrint(releasePrint(7.5,8),9)).toBe(8);expect(boundPrint(4.25,9)).toBe(4.25);expect(wrapPrint(boundPrint(20,9),9)).toBe(8);});
 it('continues down the page after the last photograph settles',()=>{expect(releasePageScroll(8,8,1,9)).toBe(true);expect(releasePageScroll(7,8,1,9)).toBe(false);expect(releasePageScroll(8,8,-1,9)).toBe(false);});
 it('releases upward page scroll at the first photograph but allows browsing forward',()=>{expect(releasePageScroll(0,0,-1,9)).toBe(true);expect(releasePageScroll(0,0,1,9)).toBe(false);expect(releasePageScroll(4,4,1,9)).toBe(false);});
 it('opens a distant print by the shorter route',()=>{expect(shortestPrint(8,0,9)).toBe(9);expect(shortestPrint(0,8,9)).toBe(-1);});
 it('normalizes wheel units without changing their direction',()=>{expect(wheelPrintDelta(0,100,0,800,200)).toBe(.5);expect(wheelPrintDelta(-200,20,0,800,200)).toBe(-1);expect(wheelPrintDelta(0,1,1,800,200)).toBe(.165);expect(wheelPrintDelta(0,1,2,800,200)).toBe(4);});
 it('snaps after release and carries fast drags forward',()=>{expect(releasePrint(2.2,0)).toBe(2);expect(releasePrint(2.2,3)).toBe(3);expect(releasePrint(2.2,-3)).toBe(1);});
 it('tilts by .28 degrees per pixel and never exceeds the prompt bounds',()=>{expect(tiltPrint(0,100)).toBeCloseTo(28*Math.PI/180);expect(tiltPrint(0,1000)).toBeCloseTo(84*Math.PI/180);expect(tiltPrint(0,-1000)).toBeCloseTo(-78*Math.PI/180);});
 it('straightens the same rail when a project opens',()=>{expect(railPoint(100,600,1)).toEqual({x:100,z:600,angle:0});expect(railPoint(0,600,0)).toEqual({x:0,z:600,angle:0});expect(railPoint(100,600,0).x).toBeLessThan(100);});
 it('fits the ring scale to short and tall viewports',()=>{expect(ringScale(320,568)).toBeCloseTo(.46*568/504);expect(ringScale(1440,900)).toBeCloseTo(1);});
 it('widens the ring on wide screens only, leaving tablet and phone sizes unchanged',()=>{const s=ringScale(1861,780);expect(ringRadius(1861,780,s)).toBeGreaterThan(600*s*1.5);const t=ringScale(889,639);expect(ringRadius(889,639,t)).toBe(600*t);expect(ringRadius(390,844,.5)).toBe(300);});
 it('turns the ring only once the whole section fills the screen',()=>{expect(alignStep(300,100)).toBeNull();expect(alignStep(60,100)).toBe(60);expect(alignStep(0,100)).toBe(0);expect(alignStep(-200,-100)).toBeNull();expect(alignStep(-40,-100)).toBe(-40);expect(alignStep(-200,100)).toBeNull();expect(alignStep(200,-100)).toBeNull();});
 it('moves a full photograph for one slow wheel notch in either direction',()=>{expect(settleWheel(.28,1)).toBe(1);expect(settleWheel(3.72,-1)).toBe(3);expect(settleWheel(2.05,1)).toBe(2);expect(settleWheel(2.4,0)).toBe(2);});
});
