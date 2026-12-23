import type { LayoutInfo, LayoutMode, Vec3 } from './showTypes';

export type CameraKeyId =
  | 'intro'
  | 'workshop'
  | 'spiralStart'
  | 'spiralMid'
  | 'spiralEnd'
  | 'star'
  | 'final';

export const CAMERA_IDS: readonly CameraKeyId[] = [
  'intro',
  'workshop',
  'spiralStart',
  'spiralMid',
  'spiralEnd',
  'star',
  'final',
];

export interface CameraKey {
  id: CameraKeyId;
  position: Vec3;
  target: Vec3;
  fov: number;
}

export const TREE_HEIGHT = 5.2;
export const STAR_Y = 5.72;
export const SCENE_CENTER_Y = 2.95;

export function getLayout(width: number, height: number): LayoutInfo {
  let mode: LayoutMode;
  if (height >= width) mode = 'portrait';
  else if (height <= 500 && width >= 640) mode = 'compactLandscape';
  else if (width >= 1024) mode = 'desktop';
  else mode = 'landscape';
  return {
    width,
    height,
    aspect: width / Math.max(1, height),
    mode,
    isPortrait: mode === 'portrait',
    isNarrow: width < 600,
  };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

function finalFraming(layout: LayoutInfo): { position: Vec3; target: Vec3; fov: number } {
  const tanHalf = (fov: number) => Math.tan((fov * Math.PI) / 360);

  if (layout.mode === 'portrait') {
    const fov = 30;
    // Fit the whole cast width, then aim below the diorama so it sits in the top ~58%.
    const distance = 3.15 / (tanHalf(fov) * layout.aspect);
    const visibleHeight = 2 * distance * tanHalf(fov);
    const divanCenterOnScreen = 0.3;
    const targetY = SCENE_CENTER_Y - (0.5 - divanCenterOnScreen) * visibleHeight;
    return { position: [0, 3.4, distance], target: [0, targetY, 0], fov };
  }

  if (layout.mode === 'compactLandscape') {
    const fov = 34;
    const distance = 7.4 / (2 * tanHalf(fov));
    return { position: [1.15, 3.95, distance], target: [1.65, 2.95, 0], fov };
  }

  if (layout.mode === 'landscape') {
    const fov = 32;
    const distance = Math.max(7.6 / (2 * tanHalf(fov)), 5.8 / (2 * tanHalf(fov) * layout.aspect));
    return { position: [0, 3.95, distance], target: [0, 2.72, 0], fov };
  }

  const fov = 32;
  const distance = Math.max(7.6 / (2 * tanHalf(fov)), 5.8 / (2 * tanHalf(fov) * layout.aspect));
  return { position: [0, 3.95, distance], target: [0, 2.72, 0], fov };
}

export function buildCameraKeyframes(layout: LayoutInfo): CameraKey[] {
  const final = finalFraming(layout);
  const d = final.position[2];
  const g = d / 12;
  const compact = layout.mode === 'compactLandscape';
  const targetShift = compact ? 1.65 : 0;
  const fx = final.target[0];

  if (layout.mode === 'portrait') {
    const fov = final.fov;
    const tan = Math.tan((fov * Math.PI) / 360);
    // Fit a half-width of the cast, then aim so the subject sits at `screenY` (0 = top).
    const frame = (halfWidth: number, centerY: number, screenY: number) => {
      const distance = halfWidth / (tan * layout.aspect);
      const visibleHeight = 2 * distance * tan;
      return { distance, targetY: centerY - (0.5 - screenY) * visibleHeight };
    };
    const workshop = frame(3.3, 1.0, 0.42);
    const spiralStart = frame(3.0, 1.5, 0.5);
    const spiralEnd = frame(2.7, 4.7, 0.5);
    const star = frame(2.0, 5.35, 0.5);
    return [
      { id: 'intro', position: [-0.4, 3.0, d * 1.1], target: [0, 2.95, 0], fov },
      { id: 'workshop', position: [0.9, 3.2, workshop.distance], target: [0, workshop.targetY, 0.1], fov },
      { id: 'spiralStart', position: [1.4, 1.3, spiralStart.distance], target: [0, spiralStart.targetY, 0], fov },
      { id: 'spiralMid', position: [-2.2, 3.2, spiralStart.distance * 0.95], target: [0, 3.1, 0], fov },
      { id: 'spiralEnd', position: [-1.3, 5.1, spiralEnd.distance], target: [0, spiralEnd.targetY, 0], fov },
      { id: 'star', position: [0.2, 5.55, star.distance], target: [0, star.targetY, 0], fov },
      { id: 'final', position: final.position, target: final.target, fov },
    ];
  }

  return [
    {
      id: 'intro',
      position: [-0.55 * g, 2.75, d * 1.16],
      target: [fx, 2.95, 0],
      fov: final.fov,
    },
    {
      id: 'workshop',
      position: [1.15 * g, 1.95, d * 0.75],
      target: [targetShift * 0.15, 1.95, 0.1],
      fov: final.fov,
    },
    {
      id: 'spiralStart',
      position: [1.6 * g, 1.0, d * 0.55],
      target: [targetShift * 0.3, 1.4, 0],
      fov: final.fov,
    },
    {
      id: 'spiralMid',
      position: [-2.4 * g, 3.1, d * 0.46],
      target: [targetShift * 0.5, 3.05, 0],
      fov: final.fov,
    },
    {
      id: 'spiralEnd',
      position: [-1.5 * g, 5.25, d * 0.46],
      target: [targetShift * 0.5, 4.9, 0],
      fov: final.fov,
    },
    {
      id: 'star',
      position: [0.25 * g, 5.35, d * 0.4],
      target: [targetShift * 0.2, 5.1, 0],
      fov: final.fov,
    },
    {
      id: 'final',
      position: final.position,
      target: final.target,
      fov: final.fov,
    },
  ];
}

/** Continuous camera path for the tree reveal: 1.15 orbits from base to crown. */
export function spiralCamera(layout: LayoutInfo, progress: number): { position: Vec3; target: Vec3 } {
  const t = clamp01(progress);
  const keys = buildCameraKeyframes(layout);
  const start = keys.find((k) => k.id === 'spiralStart')!;
  const end = keys.find((k) => k.id === 'spiralEnd')!;
  const s = smooth(t);

  const startAngle = Math.atan2(start.position[0], start.position[2]);
  const endAngle = Math.atan2(end.position[0], end.position[2]);
  // Add whole turns so the path lands exactly on spiralEnd while orbiting >1.1 times.
  const rawDelta = endAngle - startAngle;
  const minSweep = Math.PI * 2 * 1.1;
  const delta = rawDelta + Math.PI * 2 * Math.ceil((minSweep - rawDelta) / (Math.PI * 2));
  const angle = startAngle + delta * s;
  const startRadius = Math.hypot(start.position[0], start.position[2]);
  const endRadius = Math.hypot(end.position[0], end.position[2]);
  const radius = lerp(startRadius, endRadius, s) * (1 + Math.sin(Math.PI * t) * 0.12);

  const position: Vec3 = [
    Math.sin(angle) * radius,
    lerp(start.position[1], end.position[1], s) + Math.sin(Math.PI * t) * 0.12,
    Math.cos(angle) * radius,
  ];
  const target: Vec3 = [
    lerp(start.target[0], end.target[0], s),
    lerp(start.target[1], end.target[1], s),
    lerp(start.target[2], end.target[2], s),
  ];
  return { position, target };
}
