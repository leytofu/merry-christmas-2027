export const COPY = {
  title: 'A Christmas Wish',
  tap: 'Tap to begin',
  tapHelper: 'Sound on · about 50 seconds',
  loading: 'Preparing the tree…',
  greeting: 'Merry Christmas',
  namamasko: 'Namamasko po!',
  meaning: "I've come for my Christmas gift, please!",
  replay: 'Replay',
  reducedNote: 'Calm mode: reduced motion is on.',
} as const;

export type DwarfId = 'gift1' | 'gift2' | 'gift3' | 'crewLadder' | 'crewLights' | 'crewSteady';

export interface DwarfSpot {
  x: number;
  y?: number;
  z: number;
  rotY: number;
}

export interface DwarfSpec {
  id: DwarfId;
  label: string;
  home: DwarfSpot;
  entry?: DwarfSpot;
  gift?: { target: DwarfSpot; size: number };
  period: number;
  phase: number;
}

export const DWARFS: readonly DwarfSpec[] = [
  {
    id: 'gift1',
    label: 'Gift dwarf with the crimson present',
    home: { x: -2.2, z: 1.25, rotY: 0.42 },
    entry: { x: -6.9, z: 1.7, rotY: 0.85 },
    gift: { target: { x: -1.38, z: 0.92, rotY: 0.5 }, size: 0.46 },
    period: 2.3,
    phase: 0.2,
  },
  {
    id: 'gift2',
    label: 'Gift dwarf with the pine present',
    home: { x: 2.0, z: 1.3, rotY: -0.42 },
    entry: { x: 6.8, z: 1.8, rotY: -0.85 },
    gift: { target: { x: 1.22, z: 1.02, rotY: -0.5 }, size: 0.44 },
    period: 2.7,
    phase: 1.1,
  },
  {
    id: 'gift3',
    label: 'Gift dwarf with the ivory present',
    home: { x: -0.62, z: 2.1, rotY: 0.06 },
    entry: { x: -2.35, z: 6.3, rotY: 0.12 },
    gift: { target: { x: 0.12, z: 1.55, rotY: 0.1 }, size: 0.4 },
    period: 3.1,
    phase: 2.4,
  },
  {
    id: 'crewLadder',
    label: 'Dwarf hanging an ornament on the ladder',
    home: { x: 1.4, y: 1.44, z: 0.4, rotY: -1.0 },
    entry: { x: 2.25, y: 0, z: 0.95, rotY: -0.4 },
    period: 2.9,
    phase: 0.7,
  },
  {
    id: 'crewLights',
    label: 'Dwarf untangling the string lights',
    home: { x: -1.55, z: 0.78, rotY: 0.72 },
    period: 2.5,
    phase: 1.8,
  },
  {
    id: 'crewSteady',
    label: 'Dwarf steadying the ladder',
    home: { x: 2.62, z: 0.32, rotY: -0.6 },
    period: 3.3,
    phase: 3.0,
  },
] as const;

export const DWARF_BY_ID = Object.fromEntries(DWARFS.map((d) => [d.id, d])) as Record<DwarfId, DwarfSpec>;

/** Master timeline marks (seconds). Total runs 50.5s. */
export const MARKS = {
  intro: 0,
  workshop: 5.5,
  reveal: 13,
  star: 26,
  greeting: 30.5,
  namamasko: 35,
  meaning: 41.5,
  final: 46,
  end: 50.5,
} as const;

import type { ShowPhase } from './showTypes';

export type { ShowPhase } from './showTypes';

const PHASE_ORDER: readonly ShowPhase[] = [
  'loading',
  'tap',
  'intro',
  'workshop',
  'reveal',
  'star',
  'greeting',
  'namamasko',
  'meaning',
  'final',
];

export function phaseAtLeast(phase: ShowPhase, mark: ShowPhase): boolean {
  return PHASE_ORDER.indexOf(phase) >= PHASE_ORDER.indexOf(mark);
}
