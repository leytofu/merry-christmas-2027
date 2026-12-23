import { createContext, useContext } from 'react';
import type { Group, Mesh, Points } from 'three';
import type { Tier } from '../lib/showTypes';

export interface DwarfRefs {
  root: Group;
  bob: Group;
  armL: Group;
  armR: Group;
  head: Group;
  hat: Group;
  carried: Group | null;
}

export interface CameraProxy {
  px: number;
  py: number;
  pz: number;
  tx: number;
  ty: number;
  tz: number;
  fov: number;
}

export interface ShowRuntime {
  reducedMotion: boolean;
  tier: Tier;
  /** 0..1 reveal of the workshop lights and props */
  workshop: number;
  /** 0..1 lantern glow */
  lantern: number;
  /** 0..1 string lights being fixed (flicker) */
  lightsFix: number;
  /** 0..1 base-to-top tree reveal */
  tree: number;
  /** 0..1 star opening */
  star: number;
  /** 0..1 golden burst */
  burst: number;
  /** 0..1 finale warmth */
  finale: number;
  useSpiral: boolean;
  camera: CameraProxy;
  dwarfs: Partial<Record<string, DwarfRefs>>;
  placedGifts: Partial<Record<string, Group>>;
  petals: Group[];
  burstPoints: Points | null;
  burstMaterial: { opacity: number } | null;
  starLight: { intensity: number } | null;
  lanternLight: { intensity: number } | null;
  treeLight: { intensity: number } | null;
  glowMaterials: Mesh[];
  /** live timeline time for debugging/QA */
  elapsed: number;
}

export function createRuntime(): ShowRuntime {
  return {
    reducedMotion: false,
    tier: 'high',
    workshop: 0,
    lantern: 0,
    lightsFix: 0,
    tree: 0,
    star: 0,
    burst: 0,
    finale: 0,
    useSpiral: false,
    camera: { px: 0, py: 2.75, pz: 16, tx: 0, ty: 2.95, tz: 0, fov: 32 },
    dwarfs: {},
    placedGifts: {},
    petals: [],
    burstPoints: null,
    burstMaterial: null,
    starLight: null,
    lanternLight: null,
    treeLight: null,
    glowMaterials: [],
    elapsed: 0,
  };
}

export const RuntimeContext = createContext<ShowRuntime | null>(null);

export function useRuntime(): ShowRuntime {
  const runtime = useContext(RuntimeContext);
  if (!runtime) throw new Error('ShowRuntime missing');
  return runtime;
}
