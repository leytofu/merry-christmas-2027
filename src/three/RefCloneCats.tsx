import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CatSpec } from '../lib/story';
import { useRuntime } from './runtime';

const TWO_PI = Math.PI * 2;
const BEAT_RAD = 2.2 * TWO_PI;

function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

/**
 * 3D Clone #1 (from 44b4d9dc...mp4):
 * Snow-white tiny kitten with bare belly, big glossy black eyes, DIY coral-red paper Santa vest
 * with white scalloped edges, and a taped cardboard-and-red paper cone hat with cotton pom-pom.
 */
export function PaperSantaKitten({ spec }: { spec: CatSpec }) {
  const runtime = useRuntime();
  const shadow = runtime.tier !== 'low';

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

  const mats = useMemo(
    () => ({
      fur: new THREE.MeshStandardMaterial({ color: '#f7f3ee', roughness: 0.9 }),
      belly: new THREE.MeshStandardMaterial({ color: '#f2e8e2', roughness: 0.88 }),
      pink: new THREE.MeshStandardMaterial({ color: '#f09ba7', roughness: 0.72 }),
      nose: new THREE.MeshStandardMaterial({ color: '#e87e8e', roughness: 0.55 }),
      eye: new THREE.MeshStandardMaterial({ color: '#111116', roughness: 0.14, metalness: 0.1 }),
      eyeShine: new THREE.MeshStandardMaterial({
        color: '#ffffff',
        emissive: '#ffffff',
        emissiveIntensity: 0.85,
        roughness: 0.1,
      }),
      paperRed: new THREE.MeshStandardMaterial({ color: '#eb5e4b', roughness: 0.74 }),
      paperRedShade: new THREE.MeshStandardMaterial({ color: '#cf4838', roughness: 0.78 }),
      paperWhite: new THREE.MeshStandardMaterial({ color: '#faf6ef', roughness: 0.85 }),
      cardboard: new THREE.MeshStandardMaterial({ color: '#c49a6c', roughness: 0.9 }),
      tape: new THREE.MeshStandardMaterial({
        color: '#efeae2',
        roughness: 0.35,
        transparent: true,
        opacity: 0.58,
      }),
      cotton: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.98 }),
      whisker: new THREE.MeshStandardMaterial({ color: '#ded5ca', roughness: 0.5 }),
    }),
    [],
  );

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
      h.rotation.set(0, 0, 0.07);
      ht.rotation.set(0, 0, 0);
      aL.rotation.set(-0.35, 0, -0.9);
      aR.rotation.set(-0.2, 0, 0.45);
      lL.rotation.set(0, 0, 0);
      lR.rotation.set(0, 0, 0);
      tl.rotation.set(0.25, 0.2, 0);
      return;
    }

    const dt = Math.min(rawDelta, 0.05);
    const t = runtime.elapsed;
    const beat = t * BEAT_RAD;
    const halfBeat = beat * 0.5;
    const p = spec.phase;
    const style = runtime.danceStyle;
    const energy = runtime.danceEnergy;

    let bx = 0;
    let by = Math.sin(t * 2.5 + p) * 0.015;
    let bRotX = 0;
    let bRotY = 0;
    let bRotZ = Math.sin(t * 1.7 + p) * 0.03;
    let scaleY = 1 + Math.sin(t * 2.5 + p) * 0.014;
    let hRotX = 0;
    let hRotY = Math.sin(t * 1.2 + p) * 0.06;
    let hRotZ = Math.sin(t * 1.9 + p) * 0.05;
    let hatRotZ = Math.sin(t * 1.9 + p - 0.5) * 0.06;
    let armLX = -0.2;
    let armLZ = -0.35;
    let armRX = -0.2;
    let armRZ = 0.35;
    let legLX = 0;
    let legRX = 0;
    let tailY = Math.sin(t * 3.5 + p) * 0.32;

    if (style === 'entry') {
      const hop = Math.abs(Math.sin(t * 10.2 + p));
      by = hop * 0.22;
      scaleY = 1 + (hop - 0.4) * 0.13;
      bRotZ = Math.sin(t * 5.1 + p) * 0.12;
      armLX = -0.7 + Math.sin(t * 10.2 + p) * 0.45;
      armRX = -0.7 - Math.sin(t * 10.2 + p) * 0.45;
      armLZ = -0.5;
      armRZ = 0.5;
      legLX = Math.sin(t * 10.2 + p) * 0.42;
      legRX = -legLX;
    } else if (style === 'chipi' || style === 'groove') {
      // Exact viral white-kitten goofy upright shuffle + side-turn + arm wiggle!
      const shuffle = Math.sin(halfBeat + p * 0.25);
      const bounce = Math.abs(Math.sin(halfBeat + p * 0.25));
      bx = shuffle * 0.13 * energy;
      by = bounce * 0.11 * energy;
      scaleY = 1 + (bounce - 0.42) * 0.1 * energy;
      bRotY = Math.sin(halfBeat * 0.5 + p * 0.25) * 0.52 * energy;
      bRotZ = shuffle * 0.14 * energy;
      bRotX = 0.04 * energy;

      // Keeps staring adorably toward the camera while body turns sideways!
      hRotY = -bRotY * 0.55;
      hRotZ = -shuffle * 0.18 * energy;
      hRotX = Math.sin(beat) * 0.07 * energy;
      hatRotZ = -Math.sin(halfBeat + p * 0.25 - 0.45) * 0.22 * energy;

      // Goofy little arm-pump out to the side just like the reference video
      const armPump = Math.sin(beat + p * 0.25);
      armLX = -0.65 + armPump * 0.55 * energy;
      armRX = -0.65 - armPump * 0.55 * energy;
      armLZ = -0.82 - Math.max(0, armPump) * 0.48 * energy;
      armRZ = 0.82 + Math.max(0, -armPump) * 0.48 * energy;

      legLX = Math.max(0, shuffle) * 0.34 * energy;
      legRX = Math.max(0, -shuffle) * 0.34 * energy;
      tailY = Math.sin(beat + p) * 0.55 * energy;
    } else if (style === 'happy') {
      const hop = Math.pow(Math.abs(Math.sin(halfBeat + p * 0.3)), 0.8);
      by = hop * 0.36 * energy;
      scaleY = 1 + (hop - 0.38) * 0.16 * energy;
      bRotZ = Math.sin(halfBeat * 0.5 + p) * 0.12 * energy;
      hRotX = -0.1 + Math.sin(beat) * 0.12 * energy;
      hRotZ = Math.sin(halfBeat + p) * 0.18 * energy;
      hatRotZ = -Math.sin(halfBeat + p - 0.5) * 0.24 * energy;
      const cheer = Math.sin(beat + p);
      armLX = -0.35;
      armRX = -0.35;
      armLZ = -2.22 + cheer * 0.32 * energy;
      armRZ = 2.22 - cheer * 0.32 * energy;
      legLX = hop * 0.34 * energy;
      legRX = hop * 0.34 * energy;
      tailY = Math.sin(beat * 1.4 + p) * 0.62 * energy;
    } else if (style === 'oiia') {
      // Reference white kitten: playful sideways profile turn + cute quick double-arm bounce!
      const turn = Math.sin(halfBeat * 0.5 + p * 0.25);
      const bob = Math.abs(Math.sin(beat + p * 0.25));
      bx = turn * 0.11 * energy;
      by = bob * 0.12 * energy;
      scaleY = 1 + (bob - 0.42) * 0.1 * energy;
      bRotY = turn * 0.62 * energy;
      bRotZ = turn * 0.12 * energy;
      hRotY = -bRotY * 0.55;
      hRotZ = -turn * 0.15 * energy;
      hatRotZ = turn * 0.2 * energy;
      armLX = -0.85 + Math.sin(beat + p) * 0.48 * energy;
      armRX = -0.85 - Math.sin(beat + p) * 0.48 * energy;
      armLZ = -0.68;
      armRZ = 0.68;
      legLX = Math.max(0, Math.sin(beat + p)) * 0.34 * energy;
      legRX = Math.max(0, -Math.sin(beat + p)) * 0.34 * energy;
      tailY = Math.sin(beat * 1.2 + p) * 0.55 * energy;
    } else if (style === 'cheer') {
      const hop = Math.abs(Math.sin(halfBeat + p * 0.35));
      const sway = Math.sin(halfBeat * 0.5 + p * 0.35);
      bx = sway * 0.08 * energy;
      by = hop * 0.19 * energy;
      scaleY = 1 + (hop - 0.4) * 0.12 * energy;
      bRotZ = sway * 0.12 * energy;
      bRotY = sway * 0.24 * energy;
      hRotZ = Math.sin(halfBeat + p * 0.35) * 0.2 * energy;
      hatRotZ = -Math.sin(halfBeat + p * 0.35 - 0.45) * 0.22 * energy;
      const wave = Math.sin(beat * 1.15 + p * 0.5);
      armLX = -0.3;
      armRX = -0.3;
      armLZ = -2.3 + wave * 0.32 * energy;
      armRZ = 2.3 - wave * 0.32 * energy;
      legLX = Math.max(0, Math.sin(halfBeat + p)) * 0.26 * energy;
      legRX = Math.max(0, -Math.sin(halfBeat + p)) * 0.26 * energy;
      tailY = Math.sin(beat * 1.3 + p) * 0.58 * energy;
    }

    if (style !== 'oiia' && wasOiiaRef.current) {
      const wrapped = ((b.rotation.y % TWO_PI) + TWO_PI) % TWO_PI;
      b.rotation.y = wrapped > Math.PI ? wrapped - TWO_PI : wrapped;
      spinRef.current = 0;
      wasOiiaRef.current = false;
    }

    const scaleXZ = 1 / Math.sqrt(Math.max(0.75, scaleY));
    b.position.x = damp(b.position.x, bx, 12, dt);
    b.position.y = damp(b.position.y, by, 12, dt);
    b.rotation.x = damp(b.rotation.x, bRotX, 12, dt);
    b.rotation.y = style === 'oiia' ? bRotY : damp(b.rotation.y, bRotY, 10, dt);
    b.rotation.z = damp(b.rotation.z, bRotZ, 12, dt);
    b.scale.x = damp(b.scale.x, scaleXZ, 12, dt);
    b.scale.y = damp(b.scale.y, scaleY, 12, dt);
    b.scale.z = damp(b.scale.z, scaleXZ, 12, dt);

    h.rotation.x = damp(h.rotation.x, hRotX, 14, dt);
    h.rotation.y = damp(h.rotation.y, hRotY, 14, dt);
    h.rotation.z = damp(h.rotation.z, hRotZ, 14, dt);
    ht.rotation.z = damp(ht.rotation.z, hatRotZ, 9, dt);

    eL.rotation.z = damp(eL.rotation.z, 0.38 + Math.sin(beat + p) * 0.08 * energy, 14, dt);
    eR.rotation.z = damp(eR.rotation.z, -0.38 - Math.sin(beat + p) * 0.08 * energy, 14, dt);

    aL.rotation.x = damp(aL.rotation.x, armLX, 14, dt);
    aL.rotation.z = damp(aL.rotation.z, armLZ, 14, dt);
    aR.rotation.x = damp(aR.rotation.x, armRX, 14, dt);
    aR.rotation.z = damp(aR.rotation.z, armRZ, 14, dt);
    lL.rotation.x = damp(lL.rotation.x, legLX, 14, dt);
    lR.rotation.x = damp(lR.rotation.x, legRX, 14, dt);
    tl.rotation.y = damp(tl.rotation.y, tailY, 14, dt);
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
          <circleGeometry args={[0.42, 18]} />
          <meshBasicMaterial color="#02050c" transparent opacity={0.42} depthWrite={false} />
        </mesh>
      ) : null}

      <group ref={body}>
        {/* Slender white standing kitten hind legs & pink-toed paws */}
        <group ref={legL} position={[-0.14, 0.44, 0]}>
          <mesh position={[0, -0.17, 0]} material={mats.fur} castShadow={shadow}>
            <capsuleGeometry args={[0.082, 0.22, 6, 12]} />
          </mesh>
          <mesh position={[0, -0.36, 0.06]} scale={[0.95, 0.55, 1.45]} material={mats.fur} castShadow={shadow}>
            <sphereGeometry args={[0.1, 12, 10]} />
          </mesh>
          <mesh position={[0, -0.37, 0.16]} scale={[0.85, 0.45, 0.45]} material={mats.pink}>
            <sphereGeometry args={[0.055, 8, 6]} />
          </mesh>
        </group>
        <group ref={legR} position={[0.14, 0.44, 0]}>
          <mesh position={[0, -0.17, 0]} material={mats.fur} castShadow={shadow}>
            <capsuleGeometry args={[0.082, 0.22, 6, 12]} />
          </mesh>
          <mesh position={[0, -0.36, 0.06]} scale={[0.95, 0.55, 1.45]} material={mats.fur} castShadow={shadow}>
            <sphereGeometry args={[0.1, 12, 10]} />
          </mesh>
          <mesh position={[0, -0.37, 0.16]} scale={[0.85, 0.45, 0.45]} material={mats.pink}>
            <sphereGeometry args={[0.055, 8, 6]} />
          </mesh>
        </group>

        {/* Cute round bare white kitten belly sticking out below the paper vest! */}
        <mesh position={[0, 0.58, 0.04]} scale={[0.95, 1.05, 0.96]} material={mats.belly} castShadow={shadow}>
          <sphereGeometry args={[0.29, 18, 14]} />
        </mesh>
        <mesh position={[0, 0.92, 0]} material={mats.fur} castShadow={shadow}>
          <cylinderGeometry args={[0.24, 0.28, 0.48, 20]} />
        </mesh>

        {/* DIY Handmade Coral-Red Paper Santa Vest */}
        <mesh position={[0, 0.94, 0.01]} material={mats.paperRed} castShadow={shadow}>
          <cylinderGeometry args={[0.275, 0.305, 0.46, 20]} />
        </mesh>
        {/* Tan cardboard edge peek behind the paper vest */}
        <mesh position={[0, 0.705, 0.01]} material={mats.cardboard}>
          <cylinderGeometry args={[0.302, 0.308, 0.025, 20]} />
        </mesh>
        {/* White paper scalloped trim around the bottom of the vest */}
        {[-0.22, -0.11, 0, 0.11, 0.22].map((x, idx) => (
          <mesh
            key={idx}
            position={[x, 0.72, 0.28 - Math.abs(x) * 0.24]}
            scale={[1, 0.85, 0.45]}
            material={mats.paperWhite}
          >
            <sphereGeometry args={[0.058, 10, 8]} />
          </mesh>
        ))}
        {/* White paper V-collar & center split */}
        <mesh position={[-0.085, 1.13, 0.24]} rotation={[0, 0, 0.34]} material={mats.paperWhite}>
          <boxGeometry args={[0.17, 0.048, 0.05]} />
        </mesh>
        <mesh position={[0.085, 1.13, 0.24]} rotation={[0, 0, -0.34]} material={mats.paperWhite}>
          <boxGeometry args={[0.17, 0.048, 0.05]} />
        </mesh>
        <mesh position={[0, 0.91, 0.295]} material={mats.paperRedShade}>
          <boxGeometry args={[0.018, 0.4, 0.02]} />
        </mesh>
        {/* White paper buttons on the vest */}
        {[
          [-0.09, 1.0],
          [0.09, 1.0],
          [-0.095, 0.85],
          [0.095, 0.85],
        ].map(([bxPos, byPos], idx) => (
          <mesh key={idx} position={[bxPos, byPos, 0.295]} rotation={[Math.PI / 2, 0, 0]} material={mats.paperWhite}>
            <cylinderGeometry args={[0.028, 0.028, 0.016, 10]} />
          </mesh>
        ))}

        {/* Slender white swishing kitten tail */}
        <group ref={tail} position={[0, 0.56, -0.28]} rotation={[0.25, 0, 0]}>
          <mesh position={[0, 0.16, -0.12]} rotation={[-0.62, 0, 0]} material={mats.fur} castShadow={shadow}>
            <capsuleGeometry args={[0.045, 0.34, 6, 10]} />
          </mesh>
          <mesh position={[0, 0.38, -0.22]} rotation={[-0.18, 0, 0]} material={mats.fur}>
            <capsuleGeometry args={[0.04, 0.22, 6, 10]} />
          </mesh>
        </group>

        {/* Bare white kitten arms poking straight out of the sleeveless paper vest */}
        <group ref={armL} position={[-0.31, 1.03, 0.03]} rotation={[-0.2, 0, -0.35]}>
          <mesh position={[0, -0.18, 0]} material={mats.fur} castShadow={shadow}>
            <capsuleGeometry args={[0.072, 0.25, 6, 10]} />
          </mesh>
          <mesh position={[0, -0.35, 0.015]} material={mats.fur} castShadow={shadow}>
            <sphereGeometry args={[0.084, 12, 10]} />
          </mesh>
          <mesh position={[0, -0.36, 0.08]} scale={[0.9, 0.8, 0.45]} material={mats.pink}>
            <sphereGeometry args={[0.036, 8, 6]} />
          </mesh>
        </group>
        <group ref={armR} position={[0.31, 1.03, 0.03]} rotation={[-0.2, 0, 0.35]}>
          <mesh position={[0, -0.18, 0]} material={mats.fur} castShadow={shadow}>
            <capsuleGeometry args={[0.072, 0.25, 6, 10]} />
          </mesh>
          <mesh position={[0, -0.35, 0.015]} material={mats.fur} castShadow={shadow}>
            <sphereGeometry args={[0.084, 12, 10]} />
          </mesh>
          <mesh position={[0, -0.36, 0.08]} scale={[0.9, 0.8, 0.45]} material={mats.pink}>
            <sphereGeometry args={[0.036, 8, 6]} />
          </mesh>
        </group>

        {/* Big Expressive White Kitten Head */}
        <group ref={head} position={[0, 1.44, 0.03]}>
          <mesh scale={[1.1, 0.98, 1.02]} material={mats.fur} castShadow={shadow}>
            <sphereGeometry args={[0.3, 22, 18]} />
          </mesh>
          {/* Cute rosy pink kitten snout */}
          <mesh position={[-0.075, -0.075, 0.265]} scale={[1.1, 0.85, 0.9]} material={mats.belly}>
            <sphereGeometry args={[0.082, 12, 10]} />
          </mesh>
          <mesh position={[0.075, -0.075, 0.265]} scale={[1.1, 0.85, 0.9]} material={mats.belly}>
            <sphereGeometry args={[0.082, 12, 10]} />
          </mesh>
          <mesh position={[0, -0.028, 0.338]} rotation={[0.18, 0, Math.PI]} scale={[1.15, 0.8, 0.7]} material={mats.nose}>
            <coneGeometry args={[0.04, 0.048, 3]} />
          </mesh>
          <mesh position={[0, -0.105, 0.305]} scale={[1.2, 0.55, 0.5]} material={mats.pink}>
            <sphereGeometry args={[0.048, 10, 8]} />
          </mesh>

          {/* Iconic Wide Pitch-Black Glossy Kitten Eyes + Whiskers */}
          {[-1, 1].map((side) => (
            <group key={side}>
              <mesh position={[side * 0.138, 0.045, 0.262]} scale={[1, 1.06, 0.78]} material={mats.eye}>
                <sphereGeometry args={[0.066, 16, 14]} />
              </mesh>
              <mesh position={[side * 0.138 - 0.02, 0.072, 0.312]} material={mats.eyeShine}>
                <sphereGeometry args={[0.022, 10, 8]} />
              </mesh>
              <mesh position={[side * 0.138 + 0.016, 0.028, 0.31]} material={mats.eyeShine}>
                <sphereGeometry args={[0.011, 8, 6]} />
              </mesh>
              {[-0.14, 0, 0.14].map((angle, wi) => (
                <mesh
                  key={wi}
                  position={[side * 0.25, -0.065 + (wi - 1) * 0.028, 0.25]}
                  rotation={[0, side * -0.16, side * angle]}
                  material={mats.whisker}
                >
                  <boxGeometry args={[0.19, 0.008, 0.008]} />
                </mesh>
              ))}
            </group>
          ))}

          {/* Pointed White Kitten Ears with Soft Pink Inner */}
          <group ref={earL} position={[-0.25, 0.255, 0.03]} rotation={[0.08, -0.14, 0.38]}>
            <mesh material={mats.fur} castShadow={shadow}>
              <coneGeometry args={[0.135, 0.28, 4]} />
            </mesh>
            <mesh position={[0, -0.015, 0.04]} scale={[0.62, 0.72, 0.5]} material={mats.pink}>
              <coneGeometry args={[0.12, 0.23, 4]} />
            </mesh>
          </group>
          <group ref={earR} position={[0.25, 0.255, 0.03]} rotation={[0.08, 0.14, -0.38]}>
            <mesh material={mats.fur} castShadow={shadow}>
              <coneGeometry args={[0.135, 0.28, 4]} />
            </mesh>
            <mesh position={[0, -0.015, 0.04]} scale={[0.62, 0.72, 0.5]} material={mats.pink}>
              <coneGeometry args={[0.12, 0.23, 4]} />
            </mesh>
          </group>

          {/* DIY Cardboard + Coral-Red Paper Cone Santa Hat with Tape & Cotton Ball Pom-Pom */}
          <group ref={hat} position={[0, 0.24, -0.01]}>
            {/* White paper band + tan cardboard triangle tab at base */}
            <mesh position={[0, 0.03, 0]} material={mats.paperWhite} castShadow={shadow}>
              <cylinderGeometry args={[0.2, 0.22, 0.085, 16]} />
            </mesh>
            <mesh position={[0.06, 0.07, 0.19]} rotation={[0.18, 0.2, -0.1]} material={mats.cardboard}>
              <coneGeometry args={[0.065, 0.11, 3]} />
            </mesh>
            {/* Tall coral-red paper cone */}
            <mesh position={[0, 0.28, -0.02]} rotation={[-0.1, 0, -0.08]} material={mats.paperRed} castShadow={shadow}>
              <coneGeometry args={[0.215, 0.5, 18]} />
            </mesh>
            {/* Tiny Scotch-tape patch on the paper cone */}
            <mesh position={[0.07, 0.22, 0.14]} rotation={[-0.22, 0.4, -0.12]} material={mats.tape}>
              <boxGeometry args={[0.07, 0.11, 0.012]} />
            </mesh>
            {/* Fluffy cotton-ball pom-pom */}
            <mesh position={[0.03, 0.54, -0.05]} material={mats.cotton} castShadow={shadow}>
              <sphereGeometry args={[0.088, 14, 12]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

/**
 * 3D Clone #2 (from d0727107...mp4):
 * Fluffy orange-and-white tabby kitten singing passionately with animated opening mouth & squinting
 * happy eyes, wearing a boxy painted green cardboard Elf costume with Scotch tape & striped paper cone hat!
 */
export function CardboardElfKitten({ spec }: { spec: CatSpec }) {
  const runtime = useRuntime();
  const shadow = runtime.tier !== 'low';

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
  const mouth = useRef<THREE.Mesh>(null);
  const eyeOpenL = useRef<THREE.Group>(null);
  const eyeOpenR = useRef<THREE.Group>(null);
  const squintL = useRef<THREE.Mesh>(null);
  const squintR = useRef<THREE.Mesh>(null);

  const spinRef = useRef(0);
  const wasOiiaRef = useRef(false);

  const mats = useMemo(
    () => ({
      fur: new THREE.MeshStandardMaterial({ color: '#e69142', roughness: 0.88 }),
      furStripe: new THREE.MeshStandardMaterial({ color: '#b55e1c', roughness: 0.86 }),
      whiteFur: new THREE.MeshStandardMaterial({ color: '#faf4ea', roughness: 0.88 }),
      earInner: new THREE.MeshStandardMaterial({ color: '#f3aab2', roughness: 0.78 }),
      nose: new THREE.MeshStandardMaterial({ color: '#ef8696', roughness: 0.55 }),
      mouthInside: new THREE.MeshStandardMaterial({ color: '#b83c52', roughness: 0.6 }),
      eye: new THREE.MeshStandardMaterial({ color: '#2b3238', roughness: 0.16, metalness: 0.08 }),
      eyePupil: new THREE.MeshStandardMaterial({ color: '#111216', roughness: 0.15 }),
      eyeShine: new THREE.MeshStandardMaterial({
        color: '#ffffff',
        emissive: '#ffffff',
        emissiveIntensity: 0.8,
        roughness: 0.1,
      }),
      squint: new THREE.MeshStandardMaterial({ color: '#6b3a17', roughness: 0.7 }),
      elfGreen: new THREE.MeshStandardMaterial({ color: '#429e56', roughness: 0.82 }),
      elfGreenDark: new THREE.MeshStandardMaterial({ color: '#2e783f', roughness: 0.85 }),
      cardboard: new THREE.MeshStandardMaterial({ color: '#bd9264', roughness: 0.92 }),
      collarYellow: new THREE.MeshStandardMaterial({ color: '#e9c85b', roughness: 0.76 }),
      collarRed: new THREE.MeshStandardMaterial({ color: '#d84f44', roughness: 0.78 }),
      hatPink: new THREE.MeshStandardMaterial({ color: '#ec7c76', roughness: 0.76 }),
      tape: new THREE.MeshStandardMaterial({
        color: '#e5eef5',
        roughness: 0.3,
        metalness: 0.08,
        transparent: true,
        opacity: 0.52,
      }),
      belt: new THREE.MeshStandardMaterial({ color: '#3b291e', roughness: 0.75 }),
      buckle: new THREE.MeshStandardMaterial({ color: '#d9a441', roughness: 0.5, metalness: 0.4 }),
      button: new THREE.MeshStandardMaterial({ color: '#6b422a', roughness: 0.8 }),
      whisker: new THREE.MeshStandardMaterial({ color: '#f6efe4', roughness: 0.5 }),
    }),
    [],
  );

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
      h.rotation.set(-0.08, 0, -0.09);
      ht.rotation.set(0, 0, 0);
      aL.rotation.set(-0.3, 0, -0.25);
      aR.rotation.set(-0.3, 0, 0.25);
      lL.rotation.set(0, 0, 0);
      lR.rotation.set(0, 0, 0);
      tl.rotation.set(0.25, -0.2, 0);
      if (mouth.current) mouth.current.scale.set(1, 1.1, 1);
      if (eyeOpenL.current) eyeOpenL.current.visible = true;
      if (eyeOpenR.current) eyeOpenR.current.visible = true;
      if (squintL.current) squintL.current.visible = false;
      if (squintR.current) squintR.current.visible = false;
      return;
    }

    const dt = Math.min(rawDelta, 0.05);
    const t = runtime.elapsed;
    const beat = t * BEAT_RAD;
    const halfBeat = beat * 0.5;
    const p = spec.phase;
    const style = runtime.danceStyle;
    const energy = runtime.danceEnergy;

    // Animated singing mouth & passionate happy-squint eyes (signature reference meme!)
    const singCycle = Math.max(0, Math.sin(beat * 0.85 + p * 0.5));
    const isSinging = style !== 'idle' && energy > 0.2;
    const isSquinting = isSinging && Math.sin(halfBeat * 0.6 + p) > 0.25;
    if (mouth.current) {
      const targetMouthY = isSinging ? 0.35 + singCycle * 1.35 : 0.25;
      mouth.current.scale.y = damp(mouth.current.scale.y, targetMouthY, 18, dt);
      mouth.current.scale.x = damp(mouth.current.scale.x, isSinging ? 0.85 + singCycle * 0.35 : 0.7, 18, dt);
    }
    if (eyeOpenL.current && eyeOpenR.current && squintL.current && squintR.current) {
      eyeOpenL.current.visible = !isSquinting;
      eyeOpenR.current.visible = !isSquinting;
      squintL.current.visible = isSquinting;
      squintR.current.visible = isSquinting;
    }

    let bx = 0;
    let by = Math.sin(t * 2.3 + p) * 0.015;
    let bRotX = 0;
    let bRotY = 0;
    let bRotZ = Math.sin(t * 1.5 + p) * 0.03;
    let scaleY = 1 + Math.sin(t * 2.3 + p) * 0.014;
    let hRotX = -0.04;
    let hRotY = Math.sin(t * 1.1 + p) * 0.05;
    let hRotZ = Math.sin(t * 1.8 + p) * 0.06;
    let hatRotZ = Math.sin(t * 1.8 + p - 0.4) * 0.06;
    let armLX = -0.35;
    let armLZ = -0.22;
    let armRX = -0.35;
    let armRZ = 0.22;
    let legLX = 0;
    let legRX = 0;
    let tailY = Math.sin(t * 3.2 + p) * 0.3;

    if (style === 'entry') {
      const hop = Math.abs(Math.sin(t * 9.8 + p));
      by = hop * 0.2;
      scaleY = 1 + (hop - 0.4) * 0.12;
      bRotZ = Math.sin(t * 4.9 + p) * 0.1;
      legLX = Math.sin(t * 9.8 + p) * 0.36;
      legRX = -legLX;
    } else if (style === 'chipi' || style === 'groove') {
      // Passionate cardboard-elf singing rock & head tilt (chin up on high notes!)
      const sway = Math.sin(halfBeat + p * 0.2);
      const bounce = Math.abs(Math.sin(halfBeat + p * 0.2));
      bx = sway * 0.07 * energy;
      by = bounce * 0.1 * energy;
      scaleY = 1 + (bounce - 0.4) * 0.09 * energy;
      bRotZ = sway * 0.13 * energy;
      bRotY = sway * 0.18 * energy;

      hRotZ = sway * 0.34 * energy;
      hRotX = (-0.12 - singCycle * 0.16) * energy; // tilts chin up belting the song!
      hRotY = -sway * 0.16 * energy;
      hatRotZ = -Math.sin(halfBeat + p * 0.2 - 0.45) * 0.22 * energy;

      // Little white-mitten paws bobbing happily outside the cardboard box cutouts!
      const bob = Math.sin(beat + p * 0.2);
      armLX = -0.52 + bob * 0.38 * energy;
      armRX = -0.52 - bob * 0.38 * energy;
      armLZ = -0.34 - Math.max(0, bob) * 0.25 * energy;
      armRZ = 0.34 + Math.max(0, -bob) * 0.25 * energy;

      legLX = Math.max(0, sway) * 0.24 * energy;
      legRX = Math.max(0, -sway) * 0.24 * energy;
      tailY = Math.sin(beat + p) * 0.5 * energy;
    } else if (style === 'happy') {
      const hop = Math.pow(Math.abs(Math.sin(halfBeat + p * 0.35)), 0.8);
      by = hop * 0.34 * energy;
      scaleY = 1 + (hop - 0.38) * 0.15 * energy;
      bRotZ = Math.sin(halfBeat * 0.5 + p) * 0.11 * energy;
      hRotX = -0.18 - singCycle * 0.12 * energy;
      hRotZ = Math.sin(halfBeat + p) * 0.24 * energy;
      hatRotZ = -Math.sin(halfBeat + p - 0.45) * 0.22 * energy;
      const cheer = Math.sin(beat + p);
      armLX = -0.45;
      armRX = -0.45;
      armLZ = -1.9 + cheer * 0.3 * energy;
      armRZ = 1.9 - cheer * 0.3 * energy;
      legLX = hop * 0.28 * energy;
      legRX = hop * 0.28 * energy;
      tailY = Math.sin(beat * 1.4 + p) * 0.58 * energy;
    } else if (style === 'oiia') {
      // Reference cardboard-elf kitten: passionate chorus belting rock + chin lift + happy paw bounce!
      const sway = Math.sin(halfBeat + p * 0.2);
      const bounce = Math.abs(Math.sin(beat * 0.75 + p * 0.2));
      bx = sway * 0.08 * energy;
      by = bounce * 0.14 * energy;
      scaleY = 1 + (bounce - 0.4) * 0.1 * energy;
      bRotY = sway * 0.22 * energy;
      bRotZ = sway * 0.15 * energy;
      hRotZ = sway * 0.36 * energy;
      hRotX = (-0.16 - singCycle * 0.18) * energy;
      hatRotZ = -sway * 0.24 * energy;
      armLX = -0.65 + Math.sin(beat + p) * 0.42 * energy;
      armRX = -0.65 - Math.sin(beat + p) * 0.42 * energy;
      armLZ = -0.42;
      armRZ = 0.42;
      legLX = Math.max(0, sway) * 0.26 * energy;
      legRX = Math.max(0, -sway) * 0.26 * energy;
      tailY = Math.sin(beat * 1.2 + p) * 0.54 * energy;
    } else if (style === 'cheer') {
      const hop = Math.abs(Math.sin(halfBeat + p * 0.35));
      const sway = Math.sin(halfBeat * 0.5 + p * 0.35);
      bx = sway * 0.06 * energy;
      by = hop * 0.17 * energy;
      scaleY = 1 + (hop - 0.4) * 0.11 * energy;
      bRotZ = sway * 0.11 * energy;
      hRotZ = Math.sin(halfBeat + p * 0.35) * 0.24 * energy;
      hRotX = -0.14 - singCycle * 0.12 * energy;
      hatRotZ = -Math.sin(halfBeat + p * 0.35 - 0.45) * 0.2 * energy;
      const wave = Math.sin(beat * 1.15 + p * 0.5);
      armLX = -0.35;
      armRX = -0.35;
      armLZ = -2.1 + wave * 0.3 * energy;
      armRZ = 2.1 - wave * 0.3 * energy;
      legLX = Math.max(0, Math.sin(halfBeat + p)) * 0.22 * energy;
      legRX = Math.max(0, -Math.sin(halfBeat + p)) * 0.22 * energy;
      tailY = Math.sin(beat * 1.25 + p) * 0.55 * energy;
    }

    if (style !== 'oiia' && wasOiiaRef.current) {
      const wrapped = ((b.rotation.y % TWO_PI) + TWO_PI) % TWO_PI;
      b.rotation.y = wrapped > Math.PI ? wrapped - TWO_PI : wrapped;
      spinRef.current = 0;
      wasOiiaRef.current = false;
    }

    const scaleXZ = 1 / Math.sqrt(Math.max(0.75, scaleY));
    b.position.x = damp(b.position.x, bx, 12, dt);
    b.position.y = damp(b.position.y, by, 12, dt);
    b.rotation.x = damp(b.rotation.x, bRotX, 12, dt);
    b.rotation.y = style === 'oiia' ? bRotY : damp(b.rotation.y, bRotY, 10, dt);
    b.rotation.z = damp(b.rotation.z, bRotZ, 12, dt);
    b.scale.x = damp(b.scale.x, scaleXZ, 12, dt);
    b.scale.y = damp(b.scale.y, scaleY, 12, dt);
    b.scale.z = damp(b.scale.z, scaleXZ, 12, dt);

    h.rotation.x = damp(h.rotation.x, hRotX, 14, dt);
    h.rotation.y = damp(h.rotation.y, hRotY, 14, dt);
    h.rotation.z = damp(h.rotation.z, hRotZ, 14, dt);
    ht.rotation.z = damp(ht.rotation.z, hatRotZ, 9, dt);

    eL.rotation.z = damp(eL.rotation.z, 0.36 + Math.sin(beat + p) * 0.08 * energy, 14, dt);
    eR.rotation.z = damp(eR.rotation.z, -0.36 - Math.sin(beat + p) * 0.08 * energy, 14, dt);

    aL.rotation.x = damp(aL.rotation.x, armLX, 14, dt);
    aL.rotation.z = damp(aL.rotation.z, armLZ, 14, dt);
    aR.rotation.x = damp(aR.rotation.x, armRX, 14, dt);
    aR.rotation.z = damp(aR.rotation.z, armRZ, 14, dt);
    lL.rotation.x = damp(lL.rotation.x, legLX, 14, dt);
    lR.rotation.x = damp(lR.rotation.x, legRX, 14, dt);
    tl.rotation.y = damp(tl.rotation.y, tailY, 14, dt);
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
          <circleGeometry args={[0.48, 18]} />
          <meshBasicMaterial color="#02050c" transparent opacity={0.42} depthWrite={false} />
        </mesh>
      ) : null}

      <group ref={body}>
        {/* Ginger legs with white socks poking beneath the cardboard elf box */}
        <group ref={legL} position={[-0.16, 0.36, 0]}>
          <mesh position={[0, -0.14, 0]} material={mats.fur} castShadow={shadow}>
            <capsuleGeometry args={[0.088, 0.14, 6, 12]} />
          </mesh>
          <mesh position={[0, -0.28, 0.05]} scale={[1, 0.62, 1.4]} material={mats.whiteFur} castShadow={shadow}>
            <sphereGeometry args={[0.105, 12, 10]} />
          </mesh>
        </group>
        <group ref={legR} position={[0.16, 0.36, 0]}>
          <mesh position={[0, -0.14, 0]} material={mats.fur} castShadow={shadow}>
            <capsuleGeometry args={[0.088, 0.14, 6, 12]} />
          </mesh>
          <mesh position={[0, -0.28, 0.05]} scale={[1, 0.62, 1.4]} material={mats.whiteFur} castShadow={shadow}>
            <sphereGeometry args={[0.105, 12, 10]} />
          </mesh>
        </group>

        {/* DIY Boxy Painted Green Cardboard Elf Costume! */}
        <mesh position={[0, 0.78, 0]} material={mats.elfGreen} castShadow={shadow}>
          <boxGeometry args={[0.74, 0.78, 0.56]} />
        </mesh>
        {/* Tan kraft-cardboard open box rim sticking slightly above the paint */}
        <mesh position={[0, 1.175, 0]} material={mats.cardboard}>
          <boxGeometry args={[0.76, 0.032, 0.58]} />
        </mesh>
        {/* Inner dark box opening around the fluffy white chest */}
        <mesh position={[0, 1.15, 0.02]} material={mats.whiteFur}>
          <sphereGeometry args={[0.25, 16, 12]} />
        </mesh>

        {/* Hand-painted Yellow & Red Elf Zigzag Collar Triangles across the front */}
        {[-0.24, -0.12, 0, 0.12, 0.24].map((x, idx) => (
          <group key={idx} position={[x, 1.07, 0.286]}>
            <mesh rotation={[0, 0, Math.PI]} material={mats.collarYellow}>
              <coneGeometry args={[0.068, 0.13, 3]} />
            </mesh>
            <mesh position={[0, -0.02, 0.008]} rotation={[0, 0, Math.PI]} material={mats.collarRed}>
              <coneGeometry args={[0.038, 0.075, 3]} />
            </mesh>
          </group>
        ))}

        {/* Hand-drawn brown elf buttons + translucent silver Scotch tape strips! */}
        {[0.92, 0.8, 0.68].map((y, idx) => (
          <mesh key={idx} position={[0, y, 0.286]} rotation={[Math.PI / 2, 0, 0]} material={mats.button}>
            <cylinderGeometry args={[0.028, 0.028, 0.012, 10]} />
          </mesh>
        ))}
        {/* Signature Scotch tape strips down the front of the cardboard box */}
        <mesh position={[-0.08, 0.84, 0.29]} rotation={[0, 0, 0.08]} material={mats.tape}>
          <boxGeometry args={[0.075, 0.22, 0.008]} />
        </mesh>
        <mesh position={[0.07, 0.72, 0.29]} rotation={[0, 0, -0.12]} material={mats.tape}>
          <boxGeometry args={[0.14, 0.06, 0.008]} />
        </mesh>
        <mesh position={[0.22, 0.94, 0.29]} rotation={[0, 0, 0.2]} material={mats.tape}>
          <boxGeometry args={[0.065, 0.12, 0.008]} />
        </mesh>

        {/* Painted Black Belt & Gold Buckle near bottom of the box */}
        <mesh position={[0, 0.52, 0]} material={mats.belt}>
          <boxGeometry args={[0.755, 0.095, 0.575]} />
        </mesh>
        <mesh position={[0, 0.52, 0.292]} material={mats.buckle}>
          <boxGeometry args={[0.14, 0.125, 0.022]} />
        </mesh>
        <mesh position={[0, 0.52, 0.304]} material={mats.elfGreenDark}>
          <boxGeometry args={[0.065, 0.06, 0.012]} />
        </mesh>

        {/* Fluffy orange tail peeking behind the cardboard box */}
        <group ref={tail} position={[0, 0.52, -0.29]} rotation={[0.25, 0, 0]}>
          <mesh position={[0, 0.14, -0.13]} rotation={[-0.65, 0, 0]} material={mats.fur} castShadow={shadow}>
            <capsuleGeometry args={[0.055, 0.28, 6, 10]} />
          </mesh>
          <mesh position={[0, 0.34, -0.22]} material={mats.whiteFur}>
            <sphereGeometry args={[0.06, 10, 8]} />
          </mesh>
        </group>

        {/* Ginger arms with snow-white paws sticking right out of the cardboard box cutouts! */}
        <group ref={armL} position={[-0.39, 0.92, 0.06]} rotation={[-0.35, 0, -0.22]}>
          <mesh position={[0, -0.14, 0]} material={mats.fur} castShadow={shadow}>
            <capsuleGeometry args={[0.088, 0.2, 6, 10]} />
          </mesh>
          <mesh position={[0, -0.3, 0.015]} material={mats.whiteFur} castShadow={shadow}>
            <sphereGeometry args={[0.1, 12, 10]} />
          </mesh>
        </group>
        <group ref={armR} position={[0.39, 0.92, 0.06]} rotation={[-0.35, 0, 0.22]}>
          <mesh position={[0, -0.14, 0]} material={mats.fur} castShadow={shadow}>
            <capsuleGeometry args={[0.088, 0.2, 6, 10]} />
          </mesh>
          <mesh position={[0, -0.3, 0.015]} material={mats.whiteFur} castShadow={shadow}>
            <sphereGeometry args={[0.1, 12, 10]} />
          </mesh>
        </group>

        {/* Fluffy Orange-and-White Singing Kitten Head */}
        <group ref={head} position={[0, 1.46, 0.03]}>
          <mesh scale={[1.15, 0.98, 1.02]} material={mats.fur} castShadow={shadow}>
            <sphereGeometry args={[0.32, 22, 18]} />
          </mesh>
          {/* Tabby forehead M-stripes */}
          <group position={[0, 0.16, 0.285]}>
            <mesh position={[0, 0.01, 0]} rotation={[0.25, 0, 0]} material={mats.furStripe}>
              <boxGeometry args={[0.038, 0.115, 0.028]} />
            </mesh>
            <mesh position={[-0.08, -0.005, -0.015]} rotation={[0.25, 0, 0.18]} material={mats.furStripe}>
              <boxGeometry args={[0.03, 0.1, 0.024]} />
            </mesh>
            <mesh position={[0.08, -0.005, -0.015]} rotation={[0.25, 0, -0.18]} material={mats.furStripe}>
              <boxGeometry args={[0.03, 0.1, 0.024]} />
            </mesh>
          </group>

          {/* Fluffy white muzzle & cheeks */}
          <mesh position={[-0.09, -0.072, 0.28]} scale={[1.15, 0.86, 0.9]} material={mats.whiteFur}>
            <sphereGeometry args={[0.098, 14, 12]} />
          </mesh>
          <mesh position={[0.09, -0.072, 0.28]} scale={[1.15, 0.86, 0.9]} material={mats.whiteFur}>
            <sphereGeometry args={[0.098, 14, 12]} />
          </mesh>
          <mesh position={[0, -0.14, 0.265]} scale={[1.05, 0.72, 0.85]} material={mats.whiteFur}>
            <sphereGeometry args={[0.085, 12, 10]} />
          </mesh>

          {/* Pink Triangle Nose */}
          <mesh position={[0, -0.022, 0.362]} rotation={[0.18, 0, Math.PI]} scale={[1.2, 0.85, 0.7]} material={mats.nose}>
            <coneGeometry args={[0.042, 0.052, 3]} />
          </mesh>

          {/* Animated Open Singing Mouth! */}
          <mesh ref={mouth} position={[0, -0.115, 0.338]} scale={[0.9, 0.8, 0.5]} material={mats.mouthInside}>
            <sphereGeometry args={[0.058, 12, 10]} />
          </mesh>

          {/* Big Expressive Kitten Eyes + Happy Squinting Singing Eyelids + Whiskers */}
          <group ref={eyeOpenL}>
            <mesh position={[-0.135, 0.058, 0.28]} scale={[1, 1.06, 0.75]} material={mats.eye}>
              <sphereGeometry args={[0.068, 16, 14]} />
            </mesh>
            <mesh position={[-0.135, 0.058, 0.312]} scale={[0.68, 0.74, 0.5]} material={mats.eyePupil}>
              <sphereGeometry args={[0.065, 12, 10]} />
            </mesh>
            <mesh position={[-0.155, 0.085, 0.335]} material={mats.eyeShine}>
              <sphereGeometry args={[0.022, 10, 8]} />
            </mesh>
          </group>
          <group ref={eyeOpenR}>
            <mesh position={[0.135, 0.058, 0.28]} scale={[1, 1.06, 0.75]} material={mats.eye}>
              <sphereGeometry args={[0.068, 16, 14]} />
            </mesh>
            <mesh position={[0.135, 0.058, 0.312]} scale={[0.68, 0.74, 0.5]} material={mats.eyePupil}>
              <sphereGeometry args={[0.065, 12, 10]} />
            </mesh>
            <mesh position={[0.115, 0.085, 0.335]} material={mats.eyeShine}>
              <sphereGeometry args={[0.022, 10, 8]} />
            </mesh>
          </group>

          {/* Joyful squinting eyes (> <) when belting the high notes! */}
          <mesh ref={squintL} visible={false} position={[-0.135, 0.055, 0.315]} rotation={[0, 0, -0.18]} material={mats.squint}>
            <boxGeometry args={[0.125, 0.024, 0.025]} />
          </mesh>
          <mesh ref={squintR} visible={false} position={[0.135, 0.055, 0.315]} rotation={[0, 0, 0.18]} material={mats.squint}>
            <boxGeometry args={[0.125, 0.024, 0.025]} />
          </mesh>

          {/* Crisp White Kitten Whiskers */}
          {[-1, 1].map((side) => (
            <group key={side}>
              {[-0.14, 0, 0.14].map((angle, wi) => (
                <mesh
                  key={wi}
                  position={[side * 0.265, -0.06 + (wi - 1) * 0.03, 0.26]}
                  rotation={[0, side * -0.16, side * angle]}
                  material={mats.whisker}
                >
                  <boxGeometry args={[0.21, 0.0085, 0.0085]} />
                </mesh>
              ))}
            </group>
          ))}

          {/* Fluffy Pointed Ginger Ears */}
          <group ref={earL} position={[-0.255, 0.275, 0.03]} rotation={[0.08, -0.14, 0.36]}>
            <mesh material={mats.fur} castShadow={shadow}>
              <coneGeometry args={[0.145, 0.3, 4]} />
            </mesh>
            <mesh position={[0, -0.015, 0.044]} scale={[0.62, 0.72, 0.5]} material={mats.earInner}>
              <coneGeometry args={[0.125, 0.24, 4]} />
            </mesh>
          </group>
          <group ref={earR} position={[0.255, 0.275, 0.03]} rotation={[0.08, 0.14, -0.36]}>
            <mesh material={mats.fur} castShadow={shadow}>
              <coneGeometry args={[0.145, 0.3, 4]} />
            </mesh>
            <mesh position={[0, -0.015, 0.044]} scale={[0.62, 0.72, 0.5]} material={mats.earInner}>
              <coneGeometry args={[0.125, 0.24, 4]} />
            </mesh>
          </group>

          {/* DIY Green & Coral-Pink Striped Paper Cone Elf Hat */}
          <group ref={hat} position={[0.03, 0.255, -0.01]} rotation={[0, 0, -0.1]}>
            <mesh position={[0, 0.21, 0]} material={mats.elfGreen} castShadow={shadow}>
              <coneGeometry args={[0.2, 0.44, 18]} />
            </mesh>
            {/* Coral-pink diagonal paper stripe wrapped around the middle */}
            <mesh position={[0, 0.19, 0]} rotation={[0.12, 0, 0.08]} material={mats.hatPink}>
              <cylinderGeometry args={[0.095, 0.148, 0.13, 18]} />
            </mesh>
            {/* Little green brim flap */}
            <mesh position={[0, 0.015, 0]} material={mats.elfGreenDark}>
              <cylinderGeometry args={[0.205, 0.215, 0.04, 18]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
