import type { Tier, TierInput } from './showTypes';

export type { Tier, TierInput } from './showTypes';

/** Pick a quality tier once per load from device hints and a debug override. */
export function classifyTier(input: TierInput): Tier {
  if (input.override) return input.override;

  const weakMemory = input.deviceMemory !== undefined && input.deviceMemory <= 2;
  const weakCpu = input.hardwareConcurrency !== undefined && input.hardwareConcurrency <= 4;
  if (input.saveData || weakMemory || weakCpu || !input.webgl2) return 'low';

  const desktopClass =
    input.width >= 1024 &&
    !input.coarsePointer &&
    (input.hardwareConcurrency ?? 0) >= 8 &&
    (input.deviceMemory === undefined || input.deviceMemory >= 8);
  return desktopClass ? 'high' : 'mid';
}

export const TIER_CONFIG = {
  low: {
    dpr: 1,
    antialias: false,
    shadows: false,
    composer: 'css' as const,
    snow: 140,
    dust: 36,
    ornaments: 32,
    lights: 40,
    starBurst: 110,
    treeFronds: 64,
  },
  mid: {
    dpr: 1.5,
    antialias: true,
    shadows: true,
    composer: 'bloom' as const,
    snow: 320,
    dust: 80,
    ornaments: 48,
    lights: 56,
    starBurst: 190,
    treeFronds: 88,
  },
  high: {
    dpr: 2,
    antialias: true,
    shadows: true,
    composer: 'full' as const,
    snow: 560,
    dust: 140,
    ornaments: 64,
    lights: 72,
    starBurst: 300,
    treeFronds: 108,
  },
} satisfies Record<Tier, Record<string, unknown>>;
