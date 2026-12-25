import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CatSpec } from '../lib/story';
import { useRuntime } from './runtime';

type TrioCatId = 'calicoFold' | 'gingerCenter' | 'siameseSanta';

interface TrioCatPalette {
  fur: string;
  furSecondary: string;
  muzzle: string;
  earInner: string;
  nose: string;
  eyeIris: string;
  paw: string;
  legFur: string;
  tailTip: string;
  stripe: string;
  sweater: string;
  sweaterCollar: string;
  sweaterHem: string;
  sweaterHemTrim: string;
  furTrim: string;
  hat: string;
  toeBean: string;
  hasHat: boolean;
  hasFoldedEars: boolean;
  hasStripes: boolean;
  hasCalicoPatches: boolean;
  hasSiameseMask: boolean;
  hasSnowflakeBand: boolean;
  hasWhiteButtons: boolean;
}

/**
 * Exact 3 center dancing cats cloned from reference video c38b1255-c95f-4981-8db7-702d72fff9fa.mp4:
 * - Left: Calico Scottish Fold in green snowflake Christmas sweater (red collar & hem, no hat)
 * - Center: Fluffy Ginger Tabby in green-and-red Christmas sweater + plush red Santa hat
 * - Right: Siamese Kitten (cocoa face mask, dark ears & paws) in red Santa coat with white buttons + Santa hat
 */
const TRIO_PALETTES: Record<TrioCatId, TrioCatPalette> = {
  calicoFold: {
    fur: '#f6f2eb',
    furSecondary: '#dc853c',
    muzzle: '#fffdf9',
    earInner: '#f2a5b0',
    nose: '#ed8d9c',
    eyeIris: '#241e19',
    paw: '#ffffff',
    legFur: '#f4efe7',
    tailTip: '#3b2b24',
    stripe: '#3b2b24',
    sweater: '#155b35',
    sweaterCollar: '#b92226',
    sweaterHem: '#b92226',
    sweaterHemTrim: '#f9f5ee',
    furTrim: '#fbf8f2',
    hat: '#c22024',
    toeBean: '#f09ba8',
    hasHat: false,
    hasFoldedEars: true,
    hasStripes: false,
    hasCalicoPatches: true,
    hasSiameseMask: false,
    hasSnowflakeBand: true,
    hasWhiteButtons: false,
  },
  gingerCenter: {
    fur: '#e59242',
    furSecondary: '#c46c22',
    muzzle: '#fdf0db',
    earInner: '#f3a6ae',
    nose: '#e9808f',
    eyeIris: '#271e15',
    paw: '#f5d2a4',
    legFur: '#e08b3b',
    tailTip: '#c46c22',
    stripe: '#a85118',
    sweater: '#166339',
    sweaterCollar: '#bc2024',
    sweaterHem: '#bc2024',
    sweaterHemTrim: '#f9f5ee',
    furTrim: '#ffffff',
    hat: '#c92125',
    toeBean: '#f09ba8',
    hasHat: true,
    hasFoldedEars: true,
    hasStripes: true,
    hasCalicoPatches: false,
    hasSiameseMask: false,
    hasSnowflakeBand: false,
    hasWhiteButtons: false,
  },
  siameseSanta: {
    fur: '#efe3d1',
    furSecondary: '#463329',
    muzzle: '#423026',
    earInner: '#36261e',
    nose: '#2d201a',
    eyeIris: '#1c2c42',
    paw: '#3b2a22',
    legFur: '#e4d5c0',
    tailTip: '#3b2a22',
    stripe: '#3b2a22',
    sweater: '#bc2024',
    sweaterCollar: '#ffffff',
    sweaterHem: '#ffffff',
    sweaterHemTrim: '#ffffff',
    furTrim: '#ffffff',
    hat: '#c62226',
    toeBean: '#231814',
    hasHat: true,
    hasFoldedEars: false,
    hasStripes: false,
    hasCalicoPatches: false,
    hasSiameseMask: true,
    hasSnowflakeBand: false,
    hasWhiteButtons: true,
  },
};

const TWO_PI = Math.PI * 2;
/** ~132 BPM beat angular speed (rad/sec) matched to Pasko Na Naman. */
const BEAT_RAD = 2.2 * TWO_PI;

function makeMaterials(p: TrioCatPalette) {
  const mat = (color: string, roughness = 0.86, metalness = 0.02) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });
  return {
    fur: mat(p.fur, 0.9),
    furSecondary: mat(p.furSecondary, 0.88),
    muzzle: mat(p.muzzle, 0.88),
    earInner: mat(p.earInner, 0.8),
    nose: mat(p.nose, 0.52),
    paw: mat(p.paw, 0.86),
    legFur: mat(p.legFur, 0.9),
    tailTip: mat(p.tailTip, 0.88),
    stripe: mat(p.stripe, 0.88),
    sweater: mat(p.sweater, 0.84),
    sweaterCollar: mat(p.sweaterCollar, 0.86),
    sweaterHem: mat(p.sweaterHem, 0.86),
    sweaterHemTrim: mat(p.sweaterHemTrim, 0.92),
    furTrim: mat(p.furTrim, 0.97),
    hat: mat(p.hat, 0.82),
    eye: new THREE.MeshStandardMaterial({ color: p.eyeIris, roughness: 0.16, metalness: 0.1 }),
    eyeShine: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.12,
      emissive: '#ffffff',
      emissiveIntensity: 0.82,
    }),
    blush: new THREE.MeshStandardMaterial({ color: '#f295a2', roughness: 0.82 }),
    whisker: new THREE.MeshStandardMaterial({ color: '#f2ebe0', roughness: 0.5 }),
    toeBean: new THREE.MeshStandardMaterial({ color: p.toeBean, roughness: 0.65 }),
  };
}

function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

/**
 * Center dancing cat trio modeled after c38b1255-c95f-4981-8db7-702d72fff9fa.mp4:
 * tight synchronized snow-bounce, paws-together sweep, one-paw high wave, OIIA spin,
 * and iconic BOTH-PAWS-UP toe-bean celebration bounce!
 */
export function SantaCat({ spec }: { spec: CatSpec }) {
  const runtime = useRuntime();
  const palette = TRIO_PALETTES[spec.id as TrioCatId] ?? TRIO_PALETTES.gingerCenter;
  const shadow = runtime.tier !== 'low';
  const mats = useMemo(() => makeMaterials(palette), [palette]);

  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const hat = useRef<THREE.Group>(null);
  const earL = useRef<THREE.Group>(null);
  const earR = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const tail = useRef<THREE.Group>(null);

  const spinRef = useRef(0);
  const wasOiiaRef = useRef(false);

  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);

  useEffect(() => {
    if (
      !root.current ||
      !body.current ||
      !head.current ||
      !hat.current ||
      !earL.current ||
      !earR.current ||
      !armL.current ||
      !armR.current ||
      !legL.current ||
      !legR.current ||
      !tail.current
    ) {
      return;
    }
    runtime.cats[spec.id] = {
      root: root.current,
      body: body.current,
      head: head.current,
      hat: hat.current,
      earL: earL.current,
      earR: earR.current,
      armL: armL.current,
      armR: armR.current,
      legL: legL.current,
      legR: legR.current,
      tail: tail.current,
    };
    return () => {
      delete runtime.cats[spec.id];
    };
  }, [runtime, spec.id]);

  const earBaseZ = palette.hasFoldedEars ? 0.82 : 0.34;

  useFrame((_, rawDelta) => {
    const b = body.current;
    const h = head.current;
    const ht = hat.current;
    const eL = earL.current;
    const eR = earR.current;
    const aL = armL.current;
    const aR = armR.current;
    const lL = legL.current;
    const lR = legR.current;
    const tl = tail.current;
    if (!b || !h || !ht || !eL || !eR || !aL || !aR || !lL || !lR || !tl) return;

    if (runtime.reducedMotion) {
      b.position.set(0, 0, 0);
      b.rotation.set(0, 0, 0);
      b.scale.set(1, 1, 1);
      h.rotation.set(0, 0, spec.id === 'calicoFold' ? 0.08 : spec.id === 'siameseSanta' ? -0.08 : 0);
      ht.rotation.set(0, 0, 0);
      eL.rotation.set(0, 0, earBaseZ);
      eR.rotation.set(0, 0, -earBaseZ);
      aL.rotation.set(-0.22, 0, -2.28);
      aR.rotation.set(-0.22, 0, 2.28);
      lL.rotation.set(0, 0, 0);
      lR.rotation.set(0, 0, 0);
      tl.rotation.set(0.25, 0.2, 0);
      return;
    }

    const dt = Math.min(rawDelta, 0.05);
    const t = runtime.elapsed;
    const beat = t * BEAT_RAD;
    const halfBeat = beat * 0.5;
    // Tighter phase sync for the center trio so they dance together like the reference video!
    const p = spec.phase;
    const style = runtime.danceStyle;
    const energy = runtime.danceEnergy;

    let bx = 0;
    let by = Math.sin(t * 2.4 + p) * 0.016;
    let bRotX = 0;
    let bRotY = 0;
    let bRotZ = Math.sin(t * 1.6 + p) * 0.025;
    let scaleY = 1 + Math.sin(t * 2.4 + p) * 0.014;

    let hRotX = Math.sin(t * 2.0 + p) * 0.025;
    let hRotY = Math.sin(t * 1.1 + p) * 0.04;
    let hRotZ = Math.sin(t * 1.8 + p) * 0.05;

    let hatRotZ = Math.sin(t * 1.8 + p - 0.45) * 0.05;
    let hatRotX = 0;
    let earWiggle = Math.sin(t * 3.0 + p) * 0.04;

    let armLX = -0.35;
    let armLZ = -0.35;
    let armRX = -0.35;
    let armRZ = 0.35;
    let legLX = 0;
    let legRX = 0;
    let tailY = Math.sin(t * 3.4 + p) * 0.32;
    let tailX = 0.25;

    if (style === 'entry') {
      // Reference 00:00–00:02: synchronized bouncy snow march forward!
      const step = Math.sin(beat * 0.75 + p * 0.4);
      const bounce = Math.abs(step);
      by = bounce * 0.2;
      scaleY = 1 + (bounce - 0.4) * 0.12;
      bRotZ = step * 0.09;
      armLX = -0.95 + step * 0.35;
      armRX = -0.95 - step * 0.35;
      armLZ = -0.45;
      armRZ = 0.45;
      legLX = step * 0.42;
      legRX = -step * 0.42;
      tailY = step * 0.48;
      tailX = 0.38;
    } else if (style === 'chipi') {
      // Reference 00:02–00:04: synchronized PAWS-TOGETHER left/right sweep + cute head tilt!
      const sweepRaw = Math.sin(halfBeat + p * 0.14);
      const sweep = Math.tanh(sweepRaw * 1.65);
      const bounce = Math.abs(Math.sin(halfBeat + p * 0.14));
      bx = sweep * 0.09 * energy;
      by = bounce * 0.12 * energy;
      scaleY = 1 + (bounce - 0.42) * 0.1 * energy;
      bRotZ = sweep * 0.14 * energy;
      bRotY = sweep * 0.22 * energy;

      hRotZ = sweep * 0.26 * energy;
      hRotY = -sweep * 0.12 * energy;
      hRotX = Math.sin(beat + p * 0.14) * 0.07 * energy;
      hatRotZ = -Math.sin(halfBeat + p * 0.14 - 0.5) * 0.22 * energy;
      earWiggle = Math.sin(beat + p) * 0.1 * energy;

      // Both paws sweep in parallel left <-> right across the chest just like frames 00:02–00:03!
      armLX = -1.1 + Math.abs(sweep) * 0.2 * energy;
      armRX = -1.1 + Math.abs(sweep) * 0.2 * energy;
      armLZ = (-0.55 + sweep * 0.65) * energy;
      armRZ = (0.55 + sweep * 0.65) * energy;

      legLX = Math.max(0, sweepRaw) * 0.26 * energy;
      legRX = Math.max(0, -sweepRaw) * 0.26 * energy;
      tailY = Math.sin(beat + p) * 0.5 * energy;
      tailX = 0.35;
    } else if (style === 'happy') {
      // Reference 00:04–00:08: synchronized ONE-PAW HIGH WAVE + bouncy hip-lean, swapping sides!
      const hop = Math.pow(Math.abs(Math.sin(halfBeat + p * 0.15)), 0.8);
      const sideSwap = Math.sin(halfBeat * 0.35);
      const waveLeft = sideSwap < 0;
      const lean = waveLeft ? -1 : 1;

      bx = lean * 0.07 * energy;
      by = hop * 0.26 * energy;
      scaleY = 1 + (hop - 0.38) * 0.14 * energy;
      bRotZ = lean * 0.13 * energy;
      bRotY = lean * 0.16 * energy;

      hRotZ = -lean * 0.18 * energy + Math.sin(halfBeat) * 0.08 * energy;
      hRotX = -0.08 + Math.sin(beat) * 0.1 * energy;
      hatRotZ = lean * 0.2 * energy;
      earWiggle = hop * 0.12 * energy;

      const wag = Math.sin(beat * 1.1 + p * 0.2) * 0.28 * energy;
      if (waveLeft) {
        armLX = -0.22;
        armLZ = -2.35 + wag;
        armRX = -0.95;
        armRZ = 0.35;
      } else {
        armRX = -0.22;
        armRZ = 2.35 - wag;
        armLX = -0.95;
        armLZ = -0.35;
      }

      legLX = (waveLeft ? hop * 0.32 : hop * 0.14) * energy;
      legRX = (waveLeft ? hop * 0.14 : hop * 0.32) * energy;
      tailY = Math.sin(beat * 1.3 + p) * 0.56 * energy;
      tailX = 0.44;
    } else if (style === 'oiia') {
      // Reference 00:08–00:10 & 00:12–00:13: Sassy hip-sway + alternating chest-pat snow prance!
      const sway = Math.sin(halfBeat + p * 0.14);
      const step = Math.sin(beat + p * 0.14);
      const bounce = Math.abs(step);
      bx = sway * 0.08 * energy;
      by = bounce * 0.14 * energy;
      scaleY = 1 + (bounce - 0.42) * 0.11 * energy;
      bRotY = sway * 0.34 * energy;
      bRotZ = sway * 0.15 * energy;
      bRotX = 0.04 * energy;

      hRotY = -sway * 0.2 * energy;
      hRotZ = -sway * 0.18 * energy;
      hRotX = Math.sin(beat) * 0.08 * energy;
      hatRotZ = sway * 0.22 * energy;
      earWiggle = bounce * 0.12 * energy;

      // Cute alternating chest-level paw prance in sync with marching snow feet
      armLX = -1.15 + step * 0.42 * energy;
      armRX = -1.15 - step * 0.42 * energy;
      armLZ = -0.45 - Math.max(0, step) * 0.25 * energy;
      armRZ = 0.45 + Math.max(0, -step) * 0.25 * energy;

      legLX = Math.max(0, step) * 0.38 * energy;
      legRX = Math.max(0, -step) * 0.38 * energy;
      tailY = Math.sin(beat * 1.2 + p) * 0.56 * energy;
      tailX = 0.4;
    } else if (style === 'groove') {
      // Reference 00:10–00:13: ICONIC BOTH PAWS UP showing cute toe beans + synchronized bounce!
      const bounce = Math.abs(Math.sin(halfBeat + p * 0.12));
      const sway = Math.sin(halfBeat * 0.5 + p * 0.12);
      bx = sway * 0.075 * energy;
      by = bounce * 0.22 * energy;
      scaleY = 1 + (bounce - 0.4) * 0.13 * energy;
      bRotZ = sway * 0.11 * energy;
      bRotY = sway * 0.12 * energy;

      hRotZ = sway * 0.18 * energy;
      hRotX = -0.06 + Math.sin(beat) * 0.08 * energy;
      hatRotZ = -sway * 0.2 * energy;
      earWiggle = bounce * 0.1 * energy;

      // Both paws up wide beside the cheeks, flashing the cute paw pads!
      const flash = Math.sin(beat + p * 0.12) * 0.24 * energy;
      armLX = -0.22;
      armRX = -0.22;
      armLZ = -2.32 + flash;
      armRZ = 2.32 - flash;

      legLX = Math.max(0, Math.sin(halfBeat + p * 0.12)) * 0.28 * energy;
      legRX = Math.max(0, -Math.sin(halfBeat + p * 0.12)) * 0.28 * energy;
      tailY = Math.sin(beat * 1.2 + p) * 0.54 * energy;
      tailX = 0.42;
    } else if (style === 'cheer') {
      // Finale "Namamasko po!" celebration: synchronized BOTH PAWS UP double-wave + joyful bounce!
      const hop = Math.abs(Math.sin(halfBeat + p * 0.18));
      const sway = Math.sin(halfBeat * 0.5 + p * 0.18);
      bx = sway * 0.065 * energy;
      by = hop * 0.2 * energy;
      scaleY = 1 + (hop - 0.4) * 0.13 * energy;
      bRotZ = sway * 0.11 * energy;
      bRotY = sway * 0.14 * energy;

      hRotZ = Math.sin(halfBeat + p * 0.18) * 0.2 * energy;
      hRotX = -0.07 + Math.sin(beat + p * 0.18) * 0.08 * energy;
      hatRotZ = -Math.sin(halfBeat + p * 0.18 - 0.45) * 0.22 * energy;
      earWiggle = hop * 0.11 * energy;

      const wave = Math.sin(beat * 1.15 + p * 0.3);
      armLX = -0.24;
      armRX = -0.24;
      armLZ = -2.38 + wave * 0.32 * energy;
      armRZ = 2.38 - wave * 0.32 * energy;

      legLX = Math.max(0, Math.sin(halfBeat + p * 0.18)) * 0.24 * energy;
      legRX = Math.max(0, -Math.sin(halfBeat + p * 0.18)) * 0.24 * energy;
      tailY = Math.sin(beat * 1.25 + p) * 0.58 * energy;
      tailX = 0.44;
    }

    if (style !== 'oiia' && wasOiiaRef.current) {
      const wrapped = ((b.rotation.y % TWO_PI) + TWO_PI) % TWO_PI;
      b.rotation.y = wrapped > Math.PI ? wrapped - TWO_PI : wrapped;
      spinRef.current = 0;
      wasOiiaRef.current = false;
    }

    const smoothK = 12;
    const limbK = 14;
    const scaleXZ = 1 / Math.sqrt(Math.max(0.75, scaleY));

    b.position.x = damp(b.position.x, bx, smoothK, dt);
    b.position.y = damp(b.position.y, by, smoothK, dt);
    b.rotation.x = damp(b.rotation.x, bRotX, smoothK, dt);
    b.rotation.y = style === 'oiia' ? bRotY : damp(b.rotation.y, bRotY, 10, dt);
    b.rotation.z = damp(b.rotation.z, bRotZ, smoothK, dt);
    b.scale.x = damp(b.scale.x, scaleXZ, smoothK, dt);
    b.scale.y = damp(b.scale.y, scaleY, smoothK, dt);
    b.scale.z = damp(b.scale.z, scaleXZ, smoothK, dt);

    h.rotation.x = damp(h.rotation.x, hRotX, limbK, dt);
    h.rotation.y = damp(h.rotation.y, hRotY, limbK, dt);
    h.rotation.z = damp(h.rotation.z, hRotZ, limbK, dt);

    ht.rotation.x = damp(ht.rotation.x, hatRotX, 9, dt);
    ht.rotation.z = damp(ht.rotation.z, hatRotZ, 9, dt);

    eL.rotation.z = damp(eL.rotation.z, earBaseZ + earWiggle, limbK, dt);
    eR.rotation.z = damp(eR.rotation.z, -earBaseZ - earWiggle, limbK, dt);

    aL.rotation.x = damp(aL.rotation.x, armLX, limbK, dt);
    aL.rotation.z = damp(aL.rotation.z, armLZ, limbK, dt);
    aR.rotation.x = damp(aR.rotation.x, armRX, limbK, dt);
    aR.rotation.z = damp(aR.rotation.z, armRZ, limbK, dt);

    lL.rotation.x = damp(lL.rotation.x, legLX, limbK, dt);
    lR.rotation.x = damp(lR.rotation.x, legRX, limbK, dt);

    tl.rotation.y = damp(tl.rotation.y, tailY, limbK, dt);
    tl.rotation.x = damp(tl.rotation.x, tailX, limbK, dt);
  });

  return (
    <group
      ref={root}
      name={`cat-${spec.id}`}
      position={[spec.home.x, spec.home.y ?? 0, spec.home.z]}
      rotation={[0, spec.home.rotY, 0]}
      scale={spec.scale}
    >
      {!shadow ? (
        <mesh position={[0, 0.025, 0.04]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.48, 20]} />
          <meshBasicMaterial color="#02050c" transparent opacity={0.44} depthWrite={false} />
        </mesh>
      ) : null}

      <group ref={body}>
        {/* Fluffy standing kitten legs & cute paws in the snow */}
        <group ref={legL} position={[-0.155, 0.42, 0]}>
          <mesh position={[0, -0.15, 0]} material={mats.legFur} castShadow={shadow}>
            <capsuleGeometry args={[0.095, 0.16, 6, 12]} />
          </mesh>
          <mesh position={[0, -0.34, 0.05]} scale={[1, 0.65, 1.38]} material={mats.paw} castShadow={shadow}>
            <sphereGeometry args={[0.112, 14, 10]} />
          </mesh>
        </group>

        <group ref={legR} position={[0.155, 0.42, 0]}>
          <mesh position={[0, -0.15, 0]} material={mats.legFur} castShadow={shadow}>
            <capsuleGeometry args={[0.095, 0.16, 6, 12]} />
          </mesh>
          <mesh position={[0, -0.34, 0.05]} scale={[1, 0.65, 1.38]} material={mats.paw} castShadow={shadow}>
            <sphereGeometry args={[0.112, 14, 10]} />
          </mesh>
        </group>

        {/* Plump Knitted Christmas Sweater / Plush Red Santa Jacket */}
        <mesh position={[0, 0.8, 0]} material={mats.sweater} castShadow={shadow}>
          <cylinderGeometry args={[0.275, 0.39, 0.62, 24]} />
        </mesh>
        <mesh position={[0, 0.96, 0.01]} scale={[1, 0.8, 0.94]} material={mats.sweater}>
          <sphereGeometry args={[0.315, 20, 14]} />
        </mesh>

        {/* Bottom Hem (red ribbed hem + white trim on green sweaters; plush white fur hem on red Santa coat) */}
        <mesh position={[0, 0.51, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.sweaterHem} castShadow={shadow}>
          <torusGeometry args={[0.375, 0.072, 10, 26]} />
        </mesh>
        {!palette.hasWhiteButtons ? (
          <mesh position={[0, 0.575, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.sweaterHemTrim}>
            <torusGeometry args={[0.372, 0.028, 8, 26]} />
          </mesh>
        ) : null}

        {/* Ribbed Red Turtleneck Collar (green sweaters) OR Fluffy White Fur Collar (Siamese Santa coat) */}
        <mesh position={[0, 1.13, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.sweaterCollar} castShadow={shadow}>
          <torusGeometry args={[0.25, 0.078, 10, 24]} />
        </mesh>

        {/* Calico Fold's festive white snowflake knit band across the chest! */}
        {palette.hasSnowflakeBand ? (
          <group position={[0, 0.84, 0]}>
            {[-0.3, -0.18, -0.06, 0.06, 0.18, 0.3].map((ang, i) => (
              <mesh
                key={i}
                position={[Math.sin(ang * 2.8) * 0.34, i % 2 === 0 ? 0.03 : -0.03, Math.cos(ang * 2.8) * 0.34]}
                material={mats.furTrim}
              >
                <octahedronGeometry args={[0.042, 0]} />
              </mesh>
            ))}
          </group>
        ) : null}

        {/* Siamese Santa Jacket's 2 crisp white buttons down the front! */}
        {palette.hasWhiteButtons ? (
          <>
            {[0.92, 0.74].map((y) => (
              <mesh key={y} position={[0, y, 0.355]} material={mats.furTrim}>
                <sphereGeometry args={[0.044, 12, 10]} />
              </mesh>
            ))}
          </>
        ) : null}

        {/* Fluffy Swishing Cat Tail */}
        <group ref={tail} position={[0, 0.54, -0.34]} rotation={[0.25, 0, 0]}>
          <mesh position={[0, 0.14, -0.13]} rotation={[-0.65, 0, 0]} material={mats.fur} castShadow={shadow}>
            <capsuleGeometry args={[0.06, 0.28, 6, 12]} />
          </mesh>
          <mesh position={[0, 0.35, -0.24]} rotation={[-0.18, 0, 0]} material={mats.tailTip} castShadow={shadow}>
            <capsuleGeometry args={[0.056, 0.22, 6, 12]} />
          </mesh>
          <mesh position={[0, 0.49, -0.26]} material={mats.tailTip}>
            <sphereGeometry args={[0.062, 12, 10]} />
          </mesh>
        </group>

        {/* Shoulders */}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.29, 1.03, 0]} material={mats.sweater}>
            <sphereGeometry args={[0.138, 14, 12]} />
          </mesh>
        ))}

        {/* Left Arm (sweater/coat sleeve + plush white fur cuff + cute paw & toe beans!) */}
        <group ref={armL} position={[-0.33, 1.02, 0.02]} rotation={[-0.35, 0, -0.35]}>
          <mesh position={[0, -0.15, 0]} material={mats.sweater} castShadow={shadow}>
            <capsuleGeometry args={[0.092, 0.19, 6, 12]} />
          </mesh>
          <mesh position={[0, -0.27, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.furTrim}>
            <torusGeometry args={[0.095, 0.046, 8, 18]} />
          </mesh>
          <mesh position={[0, -0.37, 0.015]} scale={[1, 1.05, 0.92]} material={mats.paw} castShadow={shadow}>
            <sphereGeometry args={[0.102, 14, 10]} />
          </mesh>
          {/* Cute visible paw pad + tiny toe beans when paws go UP! */}
          <mesh position={[0, -0.375, 0.096]} scale={[1, 0.85, 0.45]} material={mats.toeBean}>
            <sphereGeometry args={[0.042, 10, 8]} />
          </mesh>
        </group>

        {/* Right Arm (sweater/coat sleeve + plush white fur cuff + cute paw & toe beans!) */}
        <group ref={armR} position={[0.33, 1.02, 0.02]} rotation={[-0.35, 0, 0.35]}>
          <mesh position={[0, -0.15, 0]} material={mats.sweater} castShadow={shadow}>
            <capsuleGeometry args={[0.092, 0.19, 6, 12]} />
          </mesh>
          <mesh position={[0, -0.27, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.furTrim}>
            <torusGeometry args={[0.095, 0.046, 8, 18]} />
          </mesh>
          <mesh position={[0, -0.37, 0.015]} scale={[1, 1.05, 0.92]} material={mats.paw} castShadow={shadow}>
            <sphereGeometry args={[0.102, 14, 10]} />
          </mesh>
          <mesh position={[0, -0.375, 0.096]} scale={[1, 0.85, 0.45]} material={mats.toeBean}>
            <sphereGeometry args={[0.042, 10, 8]} />
          </mesh>
        </group>

        {/* Fluffy Expressive Kitten Head */}
        <group ref={head} position={[0, 1.44, 0.02]}>
          <mesh scale={[1.15, 0.98, 1.02]} material={mats.fur} castShadow={shadow}>
            <sphereGeometry args={[0.32, 24, 20]} />
          </mesh>

          {/* Ginger tabby forehead M-stripes */}
          {palette.hasStripes ? (
            <group position={[0, 0.16, 0.285]}>
              <mesh position={[0, 0.01, 0]} rotation={[0.25, 0, 0]} material={mats.stripe}>
                <boxGeometry args={[0.036, 0.11, 0.028]} />
              </mesh>
              <mesh position={[-0.078, -0.005, -0.015]} rotation={[0.25, 0, 0.16]} material={mats.stripe}>
                <boxGeometry args={[0.03, 0.095, 0.025]} />
              </mesh>
              <mesh position={[0.078, -0.005, -0.015]} rotation={[0.25, 0, -0.16]} material={mats.stripe}>
                <boxGeometry args={[0.03, 0.095, 0.025]} />
              </mesh>
            </group>
          ) : null}

          {/* Calico Scottish Fold's warm orange & dark-cocoa top-head patches */}
          {palette.hasCalicoPatches ? (
            <>
              <mesh position={[-0.14, 0.19, 0.16]} scale={[1.15, 0.85, 0.8]} material={mats.furSecondary}>
                <sphereGeometry args={[0.15, 14, 12]} />
              </mesh>
              <mesh position={[0.16, 0.17, 0.15]} scale={[1.1, 0.85, 0.78]} material={mats.stripe}>
                <sphereGeometry args={[0.14, 14, 12]} />
              </mesh>
            </>
          ) : null}

          {/* Siamese Kitten's iconic cocoa-chocolate face mask! */}
          {palette.hasSiameseMask ? (
            <mesh position={[0, -0.01, 0.23]} scale={[1.28, 1.02, 0.72]} material={mats.furSecondary}>
              <sphereGeometry args={[0.195, 18, 14]} />
            </mesh>
          ) : null}

          {/* Chubby kitty muzzle puffs (:3 silhouette) */}
          <mesh position={[-0.088, -0.075, 0.285]} scale={[1.12, 0.88, 0.92]} material={mats.muzzle}>
            <sphereGeometry args={[0.098, 14, 12]} />
          </mesh>
          <mesh position={[0.088, -0.075, 0.285]} scale={[1.12, 0.88, 0.92]} material={mats.muzzle}>
            <sphereGeometry args={[0.098, 14, 12]} />
          </mesh>
          <mesh position={[0, -0.135, 0.27]} scale={[1.05, 0.72, 0.85]} material={mats.muzzle}>
            <sphereGeometry args={[0.082, 12, 10]} />
          </mesh>

          {/* Cute Triangle Kitty Nose */}
          <mesh position={[0, -0.025, 0.365]} rotation={[0.18, 0, Math.PI]} scale={[1.2, 0.85, 0.7]} material={mats.nose}>
            <coneGeometry args={[0.042, 0.052, 3]} />
          </mesh>

          {/* Big Glossy Sparkling Kitten Eyes + Whiskers */}
          {[-1, 1].map((side) => (
            <group key={side}>
              <mesh position={[side * 0.135, 0.055, 0.282]} scale={[1, 1.08, 0.75]} material={mats.eye}>
                <sphereGeometry args={[0.068, 16, 14]} />
              </mesh>
              <mesh position={[side * 0.135 - 0.022, 0.082, 0.332]} material={mats.eyeShine}>
                <sphereGeometry args={[0.023, 10, 8]} />
              </mesh>
              <mesh position={[side * 0.135 + 0.018, 0.036, 0.33]} material={mats.eyeShine}>
                <sphereGeometry args={[0.012, 8, 6]} />
              </mesh>
              {!palette.hasSiameseMask ? (
                <mesh position={[side * 0.21, -0.045, 0.252]} scale={[1.15, 0.65, 0.4]} material={mats.blush}>
                  <sphereGeometry args={[0.052, 12, 10]} />
                </mesh>
              ) : null}
              {[-0.14, 0, 0.14].map((angle, wi) => (
                <mesh
                  key={wi}
                  position={[side * 0.26, -0.065 + (wi - 1) * 0.03, 0.27]}
                  rotation={[0, side * -0.18, side * angle]}
                  material={mats.whisker}
                >
                  <boxGeometry args={[0.2, 0.0085, 0.0085]} />
                </mesh>
              ))}
            </group>
          ))}

          {/* Ears: cute folded Scottish Fold ears (calico & center ginger) OR pointed dark cocoa ears (Siamese)! */}
          <group
            ref={earL}
            position={palette.hasFoldedEars ? [-0.28, 0.215, 0.05] : [-0.255, 0.285, 0.04]}
            rotation={palette.hasFoldedEars ? [0.22, -0.14, earBaseZ] : [0.08, -0.14, earBaseZ]}
          >
            <mesh
              material={
                palette.hasCalicoPatches
                  ? mats.furSecondary
                  : palette.hasSiameseMask
                    ? mats.furSecondary
                    : mats.fur
              }
              castShadow={shadow}
            >
              <coneGeometry args={[0.135, palette.hasFoldedEars ? 0.22 : 0.3, 4]} />
            </mesh>
            <mesh position={[0, -0.015, 0.042]} scale={[0.6, 0.7, 0.5]} material={mats.earInner}>
              <coneGeometry args={[0.12, palette.hasFoldedEars ? 0.18 : 0.24, 4]} />
            </mesh>
          </group>

          <group
            ref={earR}
            position={palette.hasFoldedEars ? [0.28, 0.215, 0.05] : [0.255, 0.285, 0.04]}
            rotation={palette.hasFoldedEars ? [0.22, 0.14, -earBaseZ] : [0.08, 0.14, -earBaseZ]}
          >
            <mesh
              material={
                palette.hasCalicoPatches
                  ? mats.stripe
                  : palette.hasSiameseMask
                    ? mats.furSecondary
                    : mats.fur
              }
              castShadow={shadow}
            >
              <coneGeometry args={[0.135, palette.hasFoldedEars ? 0.22 : 0.3, 4]} />
            </mesh>
            <mesh position={[0, -0.015, 0.042]} scale={[0.6, 0.7, 0.5]} material={mats.earInner}>
              <coneGeometry args={[0.12, palette.hasFoldedEars ? 0.18 : 0.24, 4]} />
            </mesh>
          </group>

          {/* Plush Santa Hat (on center ginger & right Siamese; left Calico Fold keeps its cute folded ears bare!) */}
          <group ref={hat} position={[0, 0.255, -0.02]}>
            {palette.hasHat ? (
              <>
                <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1.0, 0.94, 1]} material={mats.furTrim} castShadow={shadow}>
                  <torusGeometry args={[0.23, 0.07, 12, 26]} />
                </mesh>
                <mesh position={[0.02, 0.21, -0.03]} rotation={[-0.18, 0, -0.14]} material={mats.hat} castShadow={shadow}>
                  <coneGeometry args={[0.24, 0.46, 22]} />
                </mesh>
                <mesh position={[0.12, 0.41, -0.08]} rotation={[-0.32, 0, -0.68]} material={mats.hat} castShadow={shadow}>
                  <coneGeometry args={[0.115, 0.27, 16]} />
                </mesh>
                <mesh position={[0.24, 0.47, -0.13]} material={mats.furTrim} castShadow={shadow}>
                  <sphereGeometry args={[0.088, 14, 12]} />
                </mesh>
              </>
            ) : null}
          </group>
        </group>
      </group>
    </group>
  );
}
