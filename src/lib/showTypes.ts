export type ShowPhase =
  | 'loading'
  | 'tap'
  | 'intro'
  | 'workshop'
  | 'reveal'
  | 'star'
  | 'greeting'
  | 'namamasko'
  | 'meaning'
  | 'final';

export type Tier = 'low' | 'mid' | 'high';

export interface TierInput {
  saveData: boolean;
  coarsePointer: boolean;
  width: number;
  hardwareConcurrency?: number;
  deviceMemory?: number;
  webgl2: boolean;
  override?: Tier | null;
}

export type LayoutMode = 'portrait' | 'compactLandscape' | 'landscape' | 'desktop';

export interface LayoutInfo {
  width: number;
  height: number;
  aspect: number;
  mode: LayoutMode;
  isPortrait: boolean;
  isNarrow: boolean;
}

export interface VoiceAssetState {
  status: 'checking' | 'absent' | 'ready';
  objectUrl?: string;
  bytes?: number;
  reason?: string;
}

export interface MusicCredit {
  title: string;
  artist: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  isStandIn: boolean;
  standInFor?: string;
  note: string;
}

export type Vec3 = [number, number, number];
