import { createContext, useContext } from 'react';
import type { Group, Mesh, Points } from 'three';
import type { CatDanceStyle } from '../lib/story';
import type { Tier } from '../lib/showTypes';

export interface CatRefs {
  root: Group;
  body: Group;
  head: Group;
  hat: Group;
  earL: Group;
  earR: Group;
  armL: Group;
  armR: Group;
  legL: Group;
  legR: Group;
  tail: Group;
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
  /** 0..1 reveal of the warm lights and festive props */
  workshop: number;
  /** 0..1 lantern glow */
  lantern: number;
  /** 0..1 string lights shimmer */
  lightsFix: number;
  /** 0..1 base-to-top tree reveal */
  tree: number;
  /** 0..1 continuous spiral camera progress (exact 0..1 avoids any jump) */
  spiralProgress: number;
  /** 0..1 star opening */
  star: number;
  /** 0..1 golden burst */
  burst: number;
  /** 0..1 finale warmth */
  finale: number;
  /** Active TikTok meme dance routine */
  danceStyle: CatDanceStyle;
  /** 0..1 dance energy multiplier smoothly ramped by GSAP */
  danceEnergy: number;
  useSpiral: boolean;
  camera: CameraProxy;
  cats: Partial<Record<string, CatRefs>>;
  petals: Group[];
  burstPoints: Points | null;
  burstMaterial: { opacity: number } | null;
  starLight: { intensity: number } | null;
  lanternLight: { intensity: number } | null;
  treeLight: { intensity: number } | null;
  glowMaterials: Mesh[];
  /** live elapsed clock in seconds */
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
    spiralProgress: 0,
    star: 0,
    burst: 0,
    finale: 0,
    danceStyle: 'idle',
    danceEnergy: 0,
    useSpiral: false,
    camera: { px: 0, py: 2.75, pz: 16, tx: 0, ty: 2.95, tz: 0, fov: 32 },
    cats: {},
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
