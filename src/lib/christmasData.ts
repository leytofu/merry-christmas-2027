import { mulberry32, range } from './random';
import type { Tier, Vec3 } from './showTypes';

export const TREE_BASE_Y = 0.55;
export const TREE_TOP_Y = 5.15;
export const TREE_MAX_RADIUS = 2.02;

export function treeRadiusAt(y: number): number {
  const t = Math.min(1, Math.max(0, (y - TREE_BASE_Y) / (TREE_TOP_Y - TREE_BASE_Y)));
  return TREE_MAX_RADIUS * Math.pow(1 - t, 0.92);
}

export interface OrnamentDatum {
  pos: Vec3;
  scale: number;
  color: string;
  shape: 'round' | 'drop';
  heightT: number;
  seed: number;
}

export interface LightDatum {
  pos: Vec3;
  color: string;
  heightT: number;
  seed: number;
}

export interface FrondDatum {
  position: Vec3;
  direction: Vec3;
  length: number;
  width: number;
  color: string;
  snow: boolean;
}

const ORNAMENT_COLORS = ['#e0554a', '#f2c56b', '#f8f0df', '#2c9b78', '#d6544a', '#ffe2a4', '#1b7a5e'];
const LIGHT_COLORS = ['#ffd27a', '#ffe9c2', '#ff8d6b', '#9be3a8', '#ffc65c'];
const FROND_COLORS = ['#0f6047', '#0c4f3b', '#14705a', '#0a4837', '#1a7a5f'];

const GOLDEN = Math.PI * (3 - Math.sqrt(5));

export function buildTreeData(tier: Tier) {
  const counts =
    tier === 'low'
      ? { ornaments: 32, lights: 40, fronds: 64 }
      : tier === 'mid'
        ? { ornaments: 48, lights: 56, fronds: 88 }
        : { ornaments: 64, lights: 72, fronds: 108 };

  const random = mulberry32(20271225);

  const ornaments: OrnamentDatum[] = Array.from({ length: counts.ornaments }, (_, i) => {
    const heightT = 0.04 + (i / counts.ornaments) * 0.9 + range(random, -0.02, 0.02);
    const t = Math.min(0.95, Math.max(0.03, heightT));
    const y = TREE_BASE_Y + t * (TREE_TOP_Y - TREE_BASE_Y);
    const angle = i * GOLDEN + range(random, -0.25, 0.25);
    const radius = treeRadiusAt(y) * range(random, 0.86, 0.99) + 0.07;
    return {
      pos: [Math.cos(angle) * radius, y - 0.04, Math.sin(angle) * radius],
      scale: range(random, 0.85, 1.25),
      color: ORNAMENT_COLORS[Math.floor(random() * ORNAMENT_COLORS.length)],
      shape: i % 4 === 1 ? 'drop' : 'round',
      heightT: t,
      seed: random(),
    };
  });

  // Lights follow a true spiral garland so they read as a wrapped string.
  const lights: LightDatum[] = Array.from({ length: counts.lights }, (_, i) => {
    const heightT = 0.04 + (i / (counts.lights - 1)) * 0.92;
    const y = TREE_BASE_Y + heightT * (TREE_TOP_Y - TREE_BASE_Y);
    const angle = heightT * Math.PI * 2 * 5.2 + range(random, -0.12, 0.12) + 0.6;
    const radius = treeRadiusAt(y) * 0.98 + 0.05;
    return {
      pos: [Math.cos(angle) * radius, y, Math.sin(angle) * radius],
      color: LIGHT_COLORS[Math.floor(random() * LIGHT_COLORS.length)],
      heightT,
      seed: random(),
    };
  });

  // Fronds are grouped into five drooping tiers.
  const tierCount = 5;
  const perTier = Math.ceil(counts.fronds / tierCount);
  const fronds: FrondDatum[] = [];
  for (let tierIndex = 0; tierIndex < tierCount; tierIndex++) {
    const baseT = 0.02 + tierIndex * 0.19;
    for (let j = 0; j < perTier; j++) {
      const y = TREE_BASE_Y + (baseT + (j % 3) * 0.018) * (TREE_TOP_Y - TREE_BASE_Y);
      const angle = (tierIndex * 0.9 + j * 2.39996 + range(random, -0.15, 0.15)) % (Math.PI * 2);
      const radiusHere = treeRadiusAt(y);
      const startR = radiusHere * range(random, 0.5, 0.68);
      const dr = radiusHere * range(random, 0.36, 0.5);
      const dy = -range(random, 0.05, 0.24);
      const direction: Vec3 = [Math.cos(angle) * dr, dy, Math.sin(angle) * dr];
      const length = Math.hypot(direction[0], direction[1], direction[2]);
      fronds.push({
        position: [Math.cos(angle) * startR, y, Math.sin(angle) * startR],
        direction,
        length,
        width: range(random, 0.78, 1.12),
        color: FROND_COLORS[Math.floor(random() * FROND_COLORS.length)],
        snow: random() > 0.35,
      });
    }
  }

  // Extra point where the garland hugs the tree.
  const garland = Array.from({ length: 90 }, (_, i) => {
    const t = i / 89;
    const y = TREE_BASE_Y + 0.25 + t * (TREE_TOP_Y - TREE_BASE_Y - 0.55);
    const angle = t * Math.PI * 2 * 5.2 + 0.9;
    const radius = treeRadiusAt(y) * 1.0 + 0.08;
    return [Math.cos(angle) * radius, y, Math.sin(angle) * radius] as Vec3;
  });

  return { ornaments, lights, fronds, garland, counts };
}
