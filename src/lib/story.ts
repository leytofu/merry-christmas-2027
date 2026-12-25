import type { ShowPhase } from './showTypes';

export const GCASH_QR_URL = `${import.meta.env.BASE_URL}gcash-qr.jpeg`;

export const REF_VIDEOS = {
  paperSanta: `${import.meta.env.BASE_URL}vids/cat-paper-santa.webp`,
  cardboardElf: `${import.meta.env.BASE_URL}vids/cat-cardboard-elf.webp`,
} as const;

export const COPY = {
  title: 'A Christmas Wish',
  tap: 'Tap to begin',
  loading: 'Preparing the tree…',
  greeting: 'Merry Christmas',
  namamasko: 'Namamasko po!',
  qrSave: 'Save QR',
  qrShow: 'Show QR',
  qrClose: 'Hide QR',
  replay: 'Replay',
  reducedNote: 'Calm mode: reduced motion is on.',
} as const;

export type CatId = 'calicoFold' | 'gingerCenter' | 'siameseSanta' | 'paperSanta' | 'cardboardElf';

export type CatDanceStyle = 'idle' | 'entry' | 'chipi' | 'happy' | 'oiia' | 'groove' | 'cheer';

export interface CatSpot {
  x: number;
  y?: number;
  z: number;
  rotY: number;
}

export interface CatSpec {
  id: CatId;
  label: string;
  home: CatSpot;
  entry: CatSpot;
  /** Phase offset in radians so the squad feels alive and organic, never robotic */
  phase: number;
  /** Slight scale personality */
  scale: number;
}

export const CATS: readonly CatSpec[] = [
  // Left individual cloned cat (bigger & closer to the center trio)
  {
    id: 'paperSanta',
    label: 'White kitten in a handmade paper Santa vest and hat',
    home: { x: -2.06, z: 1.98, rotY: 0.2 },
    entry: { x: -4.8, z: 2.3, rotY: 0.55 },
    phase: 0.85,
    scale: 1.05,
  },
  // Center dancing trio cloned from c38b1255-c95f-4981-8db7-702d72fff9fa.mp4
  {
    id: 'calicoFold',
    label: 'Calico Scottish Fold cat in a green snowflake Christmas sweater',
    home: { x: -1.0, z: 1.66, rotY: 0.06 },
    entry: { x: -2.1, z: 2.1, rotY: 0.16 },
    phase: 0.0,
    scale: 0.98,
  },
  {
    id: 'gingerCenter',
    label: 'Fluffy ginger tabby cat in a green-and-red Christmas sweater and Santa hat',
    home: { x: 0.0, z: 1.9, rotY: 0.0 },
    entry: { x: 0.0, z: 4.6, rotY: 0.0 },
    phase: 0.1,
    scale: 1.06,
  },
  {
    id: 'siameseSanta',
    label: 'Siamese kitten in a red Santa coat with white buttons and Santa hat',
    home: { x: 1.0, z: 1.66, rotY: -0.06 },
    entry: { x: 2.1, z: 2.1, rotY: -0.16 },
    phase: 0.2,
    scale: 1.0,
  },
  // Right individual cloned cat (bigger & closer to the center trio)
  {
    id: 'cardboardElf',
    label: 'Orange tabby kitten singing in a painted green cardboard elf box',
    home: { x: 2.06, z: 1.98, rotY: -0.2 },
    entry: { x: 4.8, z: 2.3, rotY: -0.55 },
    phase: 1.25,
    scale: 1.06,
  },
] as const;

export const CAT_BY_ID = Object.fromEntries(CATS.map((c) => [c.id, c])) as Record<CatId, CatSpec>;

/**
 * Master timeline marks (seconds):
 * 0.0–8.2s: quiet Christmas tree intro & spiral lighting up to the topper star.
 * 8.2s: star blooms open -> all 5 cats pop up + Pasko Na Naman (35.15s) starts!
 * 34.2s (music 0:26.0): Namamasko po! on the final held note.
 * 37.6s (music 0:29.4): GCash QR pops up cleanly after Namamasko po!
 */
export const MARKS = {
  intro: 0,
  workshop: 1.4,
  reveal: 2.2,
  star: 8.2,
  greeting: 29.0,
  namamasko: 34.2,
  meaning: 36.0,
  final: 37.6,
  end: 43.2,
} as const;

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
