import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { DwarfId, DwarfSpec } from '../lib/story';
import { Gift, GIFT_STYLES } from './Gift';
import { useRuntime } from './runtime';

interface Palette {
  coat: string;
  coatDark: string;
  hat: string;
  hatTrim: string;
  beard: string;
  beardShade: string;
  scarf: string;
  mittens: string;
  boots: string;
  pom: string;
  beardLength: number;
  beardWidth: number;
}

const VARIANTS: Record<DwarfId, Palette> = {
  gift1: {
    coat: '#b23c3a',
    coatDark: '#7d2728',
    hat: '#a03231',
    hatTrim: '#f3ead8',
    beard: '#f2e8d6',
    beardShade: '#ddd0b8',
    scarf: '#d9a64b',
    mittens: '#6b4527',
    boots: '#38261d',
    pom: '#f3ead8',
    beardLength: 1.05,
    beardWidth: 0.95,
  },
  gift2: {
    coat: '#17624e',
    coatDark: '#0d4335',
    hat: '#125242',
    hatTrim: '#f3ead8',
    beard: '#c9c3ba',
    beardShade: '#aaa49c',
    scarf: '#c8403c',
    mittens: '#7a3a2c',
    boots: '#2e211b',
    pom: '#f3ead8',
    beardLength: 0.92,
    beardWidth: 1.08,
  },
  gift3: {
    coat: '#e3d6bb',
    coatDark: '#b7a688',
    hat: '#b23c3a',
    hatTrim: '#f8f1e3',
    beard: '#7c4a2d',
    beardShade: '#623823',
    scarf: '#17624e',
    mittens: '#8b2f2c',
    boots: '#3a261a',
    pom: '#f8f1e3',
    beardLength: 0.88,
    beardWidth: 0.9,
  },
  crewLadder: {
    coat: '#7b3f68',
    coatDark: '#55294a',
    hat: '#6a3159',
    hatTrim: '#ecd9c0',
    beard: '#efe5d2',
    beardShade: '#d6c8b0',
    scarf: '#e2b25c',
    mittens: '#55342a',
    boots: '#2d1f1b',
    pom: '#ecd9c0',
    beardLength: 1.0,
    beardWidth: 0.88,
  },
  crewLights: {
    coat: '#c58a32',
    coatDark: '#8f6120',
    hat: '#25436b',
    hatTrim: '#f3ead8',
    beard: '#dcd4c6',
    beardShade: '#bdb3a2',
    scarf: '#b23c3a',
    mittens: '#3c3a44',
    boots: '#2b2320',
    pom: '#f3ead8',
    beardLength: 0.8,
    beardWidth: 1.12,
  },
  crewSteady: {
    coat: '#3f5f86',
    coatDark: '#2a4160',
    hat: '#2a4568',
    hatTrim: '#eadbcf',
    beard: '#9a663c',
    beardShade: '#7c4f2d',
    scarf: '#efe4cf',
    mittens: '#4e3528',
    boots: '#30231c',
    pom: '#eadbcf',
    beardLength: 0.96,
    beardWidth: 1.0,
  },
};

const SKIN = '#f0b995';
const ROSE = '#e59485';
const DARK = '#211712';

function makeMaterials(p: Palette) {
  const fabric = (color: string, roughness = 0.82) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.02 });
  return {
    coat: fabric(p.coat, 0.84),
    coatDark: fabric(p.coatDark, 0.86),
    hat: fabric(p.hat, 0.86),
    hatTrim: fabric(p.hatTrim, 1),
    beard: fabric(p.beard, 0.95),
    beardShade: fabric(p.beardShade, 0.95),
    scarf: fabric(p.scarf, 0.9),
    mittens: fabric(p.mittens, 0.8),
    boots: fabric(p.boots, 0.68),
    pom: fabric(p.pom, 1),
    skin: new THREE.MeshStandardMaterial({ color: SKIN, roughness: 0.72 }),
    rose: new THREE.MeshStandardMaterial({ color: ROSE, roughness: 0.7 }),
    dark: new THREE.MeshStandardMaterial({ color: DARK, roughness: 0.45 }),
    gold: new THREE.MeshStandardMaterial({ color: '#e9b857', roughness: 0.34, metalness: 0.7 }),
    eyeShine: new THREE.MeshStandardMaterial({ color: '#fff8ea', roughness: 0.3, emissive: '#fff2d4', emissiveIntensity: 0.35 }),
  };
}

/** Shared sculpted storybook dwarf: hat, layered beard, coat, scarf, mittens, boots and joints. */
export function Dwarf({ spec }: { spec: DwarfSpec }) {
  const runtime = useRuntime();
  const palette = VARIANTS[spec.id];
  const root = useRef<THREE.Group>(null);
  const bob = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const hat = useRef<THREE.Group>(null);
  const carried = useRef<THREE.Group>(null);
  const shadow = runtime.tier !== 'low';
  const mats = useMemo(() => makeMaterials(palette), [palette]);

  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);

  useEffect(() => {
    if (!root.current || !bob.current || !armL.current || !armR.current || !head.current || !hat.current) return;
    runtime.dwarfs[spec.id] = {
      root: root.current,
      bob: bob.current,
      armL: armL.current,
      armR: armR.current,
      head: head.current,
      hat: hat.current,
      carried: carried.current,
    };
    return () => {
      delete runtime.dwarfs[spec.id];
    };
  }, [runtime, spec.id]);

  useFrame(() => {
    if (runtime.reducedMotion || !bob.current || !hat.current) return;
    const speed = (Math.PI * 2) / spec.period;
    const t = runtime.elapsed * speed + spec.phase;
    bob.current.position.y = Math.sin(t) * 0.016;
    bob.current.rotation.z = Math.sin(t * 0.63 + spec.phase) * 0.022;
    hat.current.rotation.z = Math.sin(t * 0.82 + 1.3) * 0.03;
  });

  const bL = palette.beardLength;
  const bW = palette.beardWidth;
  const giftStyle = GIFT_STYLES[spec.id];
  const carriedSize = spec.gift?.size ?? 0.42;

  return (
    <group
      ref={root}
      name={`dwarf-${spec.id}`}
      position={[spec.home.x, spec.home.y ?? 0, spec.home.z]}
      rotation={[0, spec.home.rotY, 0]}
    >
      {!shadow && !spec.home.y ? (
        <mesh position={[0, 0.025, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.56, 20]} />
          <meshBasicMaterial color="#02050c" transparent opacity={0.45} depthWrite={false} />
        </mesh>
      ) : null}

      <group ref={bob}>
        {/* legs and boots */}
        {[-1, 1].map((side) => (
          <group key={side}>
            <mesh position={[side * 0.17, 0.36, 0]} material={mats.coatDark}>
              <capsuleGeometry args={[0.105, 0.26, 6, 12]} />
            </mesh>
            <mesh position={[side * 0.17, 0.1, 0.07]} scale={[1, 0.62, 1.55]} material={mats.boots} castShadow={shadow}>
              <sphereGeometry args={[0.13, 14, 10]} />
            </mesh>
          </group>
        ))}

        {/* coat, belt, buckle */}
        <mesh position={[0, 0.82, 0]} material={mats.coat} castShadow={shadow}>
          <cylinderGeometry args={[0.3, 0.45, 0.68, 22]} />
        </mesh>
        <mesh position={[0, 1.0, 0.02]} scale={[1, 0.8, 0.94]} material={mats.coat}>
          <sphereGeometry args={[0.35, 20, 14]} />
        </mesh>
        <mesh position={[0, 0.8, 0]} material={mats.boots}>
          <cylinderGeometry args={[0.405, 0.425, 0.095, 24]} />
        </mesh>
        <mesh position={[0, 0.8, 0.415]} material={mats.gold}>
          <boxGeometry args={[0.14, 0.13, 0.05]} />
        </mesh>
        <mesh position={[0, 0.8, 0.443]} material={mats.boots}>
          <boxGeometry args={[0.06, 0.055, 0.02]} />
        </mesh>
        {/* tiny coat buttons */}
        {[0.96, 1.06].map((y) => (
          <mesh key={y} position={[0, y, 0.345]} material={mats.gold}>
            <sphereGeometry args={[0.032, 10, 8]} />
          </mesh>
        ))}

        {/* scarf */}
        <mesh position={[0, 1.19, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.scarf} castShadow={shadow}>
          <torusGeometry args={[0.255, 0.078, 10, 24]} />
        </mesh>
        <mesh position={[0.17, 1.02, 0.27]} rotation={[0.1, 0, -0.16]} material={mats.scarf}>
          <boxGeometry args={[0.15, 0.32, 0.075]} />
        </mesh>
        <mesh position={[0.21, 0.85, 0.3]} rotation={[0.1, 0, -0.16]} material={mats.hatTrim}>
          <boxGeometry args={[0.16, 0.045, 0.085]} />
        </mesh>

        {/* shoulders */}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.33, 1.08, 0]} material={mats.coat}>
            <sphereGeometry args={[0.165, 16, 12]} />
          </mesh>
        ))}

        {/* arms */}
        <group ref={armL} position={[-0.37, 1.07, 0]} rotation={[0, 0, -0.24]}>
          <mesh position={[0, -0.2, 0]} material={mats.coat} castShadow={shadow}>
            <capsuleGeometry args={[0.105, 0.28, 6, 12]} />
          </mesh>
          <mesh position={[0, -0.36, 0]} material={mats.scarf}>
            <cylinderGeometry args={[0.115, 0.125, 0.09, 12]} />
          </mesh>
          <mesh position={[0, -0.45, 0.015]} scale={[1, 1.08, 0.95]} material={mats.mittens} castShadow={shadow}>
            <sphereGeometry args={[0.12, 14, 10]} />
          </mesh>
        </group>
        <group ref={armR} position={[0.37, 1.07, 0]} rotation={[0, 0, 0.24]}>
          <mesh position={[0, -0.2, 0]} material={mats.coat} castShadow={shadow}>
            <capsuleGeometry args={[0.105, 0.28, 6, 12]} />
          </mesh>
          <mesh position={[0, -0.36, 0]} material={mats.scarf}>
            <cylinderGeometry args={[0.115, 0.125, 0.09, 12]} />
          </mesh>
          <mesh position={[0, -0.45, 0.015]} scale={[1, 1.08, 0.95]} material={mats.mittens} castShadow={shadow}>
            <sphereGeometry args={[0.12, 14, 10]} />
          </mesh>
        </group>

        {/* head */}
        <group ref={head} position={[0, 1.42, 0]}>
          <mesh scale={[1, 1.02, 0.98]} material={mats.skin} castShadow={shadow}>
            <sphereGeometry args={[0.27, 22, 18]} />
          </mesh>
          {[-1, 1].map((side) => (
            <group key={side}>
              <mesh position={[side * 0.27, -0.01, 0]} scale={[0.7, 1, 0.9]} material={mats.skin}>
                <sphereGeometry args={[0.07, 12, 10]} />
              </mesh>
              <mesh position={[side * 0.095, 0.06, 0.243]} material={mats.dark}>
                <sphereGeometry args={[0.033, 12, 10]} />
              </mesh>
              <mesh position={[side * 0.085 - 0.012, 0.072, 0.27]} material={mats.eyeShine}>
                <sphereGeometry args={[0.011, 8, 6]} />
              </mesh>
              <mesh position={[side * 0.1, 0.14, 0.25]} rotation={[0, 0, side * -0.22]} material={mats.beardShade}>
                <boxGeometry args={[0.12, 0.034, 0.04]} />
              </mesh>
              <mesh position={[side * 0.155, -0.055, 0.205]} scale={[1, 0.8, 0.6]} material={mats.rose}>
                <sphereGeometry args={[0.062, 12, 10]} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, -0.025, 0.275]} scale={[1, 0.92, 1.18]} material={mats.rose} castShadow={shadow}>
            <sphereGeometry args={[0.09, 16, 12]} />
          </mesh>

          {/* moustache */}
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.1, -0.095, 0.27]} rotation={[0.2, 0, side * 0.32]} scale={[1.35, 0.5, 0.55]} material={mats.beard}>
              <sphereGeometry args={[0.095, 14, 10]} />
            </mesh>
          ))}
          {/* layered beard */}
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.195, -0.16, 0.11]} scale={[0.75, 1.15, 0.85]} material={mats.beard}>
              <sphereGeometry args={[0.13, 14, 10]} />
            </mesh>
          ))}
          <mesh position={[0, -0.37 * bL, 0.15]} rotation={[Math.PI - 0.14, 0, 0]} scale={[bW, bL, bW * 0.78]} material={mats.beard} castShadow={shadow}>
            <coneGeometry args={[0.265, 0.62, 20]} />
          </mesh>
          <mesh position={[0, -0.46 * bL, 0.22]} rotation={[Math.PI - 0.2, 0, 0]} scale={[bW * 0.72, bL * 0.85, bW * 0.6]} material={mats.beardShade}>
            <coneGeometry args={[0.24, 0.56, 16]} />
          </mesh>

          {/* hat */}
          <group ref={hat} position={[0, 0.2, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.hatTrim} castShadow={shadow}>
              <torusGeometry args={[0.272, 0.083, 12, 28]} />
            </mesh>
            <mesh position={[0, 0.29, -0.05]} rotation={[-0.22, 0, 0.13]} material={mats.hat} castShadow={shadow}>
              <coneGeometry args={[0.3, 0.68, 22]} />
            </mesh>
            <mesh position={[-0.09, 0.635, -0.11]} material={mats.pom} castShadow={shadow}>
              <sphereGeometry args={[0.095, 14, 12]} />
            </mesh>
          </group>
        </group>

        {spec.gift && giftStyle ? (
          <group ref={carried} position={[0, 0.5, 0.47]}>
            <Gift
              size={[carriedSize, carriedSize * 0.82, carriedSize]}
              color={giftStyle.color}
              ribbon={giftStyle.ribbon}
              shadow={shadow}
            />
          </group>
        ) : null}
      </group>
    </group>
  );
}
