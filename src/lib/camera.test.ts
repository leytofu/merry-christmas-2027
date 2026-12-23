import { describe, expect, it } from 'vitest';
import { buildCameraKeyframes, getLayout, spiralCamera } from './camera';

const finite = (v: [number, number, number]) => v.every(Number.isFinite);
const distance = (a: [number, number, number], b: [number, number, number]) =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

describe('getLayout', () => {
  it('classifies portrait, compact landscape and desktop viewports', () => {
    expect(getLayout(390, 844).mode).toBe('portrait');
    expect(getLayout(320, 568).mode).toBe('portrait');
    expect(getLayout(844, 390).mode).toBe('compactLandscape');
    expect(getLayout(768, 1024).mode).toBe('portrait');
    expect(getLayout(1024, 768).mode).toBe('desktop');
    expect(getLayout(1440, 900).mode).toBe('desktop');
  });

  it('reports usable aspect and narrow flags', () => {
    const phone = getLayout(390, 844);
    expect(phone.aspect).toBeCloseTo(390 / 844, 5);
    expect(phone.isNarrow).toBe(true);
    expect(getLayout(1440, 900).isNarrow).toBe(false);
  });
});

describe('buildCameraKeyframes', () => {
  const ids = ['intro', 'workshop', 'spiralStart', 'spiralMid', 'spiralEnd', 'star', 'final'] as const;

  it('produces every named, finite keyframe for every layout', () => {
    for (const [w, h] of [
      [320, 568],
      [390, 844],
      [844, 390],
      [768, 1024],
      [1024, 768],
      [1440, 900],
    ]) {
      const keys = buildCameraKeyframes(getLayout(w, h));
      expect(keys.map((k) => k.id)).toEqual([...ids]);
      for (const key of keys) {
        expect(finite(key.position)).toBe(true);
        expect(finite(key.target)).toBe(true);
        expect(key.fov).toBeGreaterThan(20);
        expect(key.fov).toBeLessThan(50);
      }
    }
  });

  it('frames the portrait finale from farther back and aims lower so the diorama sits high', () => {
    const portrait = buildCameraKeyframes(getLayout(390, 844));
    const desktop = buildCameraKeyframes(getLayout(1440, 900));
    const pFinal = portrait.find((k) => k.id === 'final')!;
    const dFinal = desktop.find((k) => k.id === 'final')!;
    expect(Math.abs(pFinal.position[2])).toBeGreaterThan(Math.abs(dFinal.position[2]));
    expect(pFinal.target[1]).toBeLessThan(3.0);
    expect(dFinal.target[1]).toBeGreaterThan(pFinal.target[1]);
  });

  it('starts the reveal low and ends high around the tree', () => {
    const keys = buildCameraKeyframes(getLayout(1440, 900));
    const start = keys.find((k) => k.id === 'spiralStart')!;
    const mid = keys.find((k) => k.id === 'spiralMid')!;
    const end = keys.find((k) => k.id === 'spiralEnd')!;
    expect(start.position[1]).toBeLessThan(2.5);
    expect(end.position[1]).toBeGreaterThan(4);
    expect(mid.position[1]).toBeGreaterThan(start.position[1]);
    expect(mid.position[1]).toBeLessThan(end.position[1]);
    expect(distance(mid.position, start.position)).toBeGreaterThan(1);
  });

  it('pulls back for the finale compared with the star close-up', () => {
    const keys = buildCameraKeyframes(getLayout(1440, 900));
    const star = keys.find((k) => k.id === 'star')!;
    const final = keys.find((k) => k.id === 'final')!;
    expect(distance(final.position, final.target)).toBeGreaterThan(distance(star.position, star.target));
  });
});

describe('spiralCamera', () => {
  it('is continuous at both ends and orbits around the tree in between', () => {
    const layout = getLayout(1440, 900);
    const keys = buildCameraKeyframes(layout);
    const startKey = keys.find((k) => k.id === 'spiralStart')!;
    const endKey = keys.find((k) => k.id === 'spiralEnd')!;
    const start = spiralCamera(layout, 0);
    const end = spiralCamera(layout, 1);
    expect(distance(start.position, startKey.position)).toBeLessThan(0.01);
    expect(distance(end.position, endKey.position)).toBeLessThan(0.01);

    const a = spiralCamera(layout, 0.25).position;
    const b = spiralCamera(layout, 0.5).position;
    const c = spiralCamera(layout, 0.75).position;
    const angle = (p: [number, number, number]) => Math.atan2(p[0], p[2]);
    const sweep = Math.abs(angle(c) - angle(a));
    expect(sweep > 0.6 || Math.abs(angle(b) - angle(a)) + Math.abs(angle(c) - angle(b)) > 0.6).toBe(true);
    expect(b[1]).toBeGreaterThan(a[1]);
    expect(c[1]).toBeGreaterThan(b[1]);
  });

  it('clamps progress outside 0..1', () => {
    const layout = getLayout(390, 844);
    expect(spiralCamera(layout, -1).position).toEqual(spiralCamera(layout, 0).position);
    expect(spiralCamera(layout, 2).position).toEqual(spiralCamera(layout, 1).position);
  });
});
