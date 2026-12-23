import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { STAR_Y } from '../lib/camera';
import { useRuntime } from './runtime';

const PETAL_COUNT = 8;
const PETAL_GEOMETRY = new THREE.ConeGeometry(0.105, 0.6, 6);
const RAY_GEOMETRY = new THREE.ConeGeometry(0.06, 0.4, 5);

/** Faceted gold star whose petals unfold like a flower as the timeline's star value opens. */
export function Star() {
  const runtime = useRuntime();
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const point = useRef<THREE.PointLight>(null);
  const petals = useRef<(THREE.Group | null)[]>([]);

  useEffect(() => {
    runtime.petals = petals.current.filter((p): p is THREE.Group => Boolean(p));
    return () => {
      runtime.petals = [];
    };
  }, [runtime]);

  const petalMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ffd37c',
        emissive: '#ffb43f',
        emissiveIntensity: 0.95,
        metalness: 0.55,
        roughness: 0.28,
      }),
    [],
  );
  const rayMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#f6c35d',
        emissive: '#ff9f2e',
        emissiveIntensity: 0.7,
        metalness: 0.5,
        roughness: 0.35,
      }),
    [],
  );

  useEffect(
    () => () => {
      petalMaterial.dispose();
      rayMaterial.dispose();
    },
    [petalMaterial, rayMaterial],
  );

  useFrame(() => {
    const s = runtime.star;
    const open = s * s * (3 - 2 * s);
    for (let i = 0; i < PETAL_COUNT; i++) {
      const primary = petals.current[i];
      if (primary) primary.rotation.z = open * (i / PETAL_COUNT) * Math.PI * 2;
      const secondary = petals.current[i + PETAL_COUNT];
      if (secondary) secondary.rotation.z = open * ((i + 0.5) / PETAL_COUNT) * Math.PI * 2;
    }
    if (core.current) {
      const pulse = 1 + open * 0.22 + Math.sin(runtime.elapsed * 2.2) * 0.025 * open;
      core.current.scale.setScalar(pulse);
    }
    if (group.current) group.current.rotation.y = open * 0.12;
    if (point.current) point.current.intensity = open * 14 + runtime.burst * 22;
  });

  return (
    <group ref={group} position={[0, STAR_Y, 0]}>
      <mesh ref={core} rotation={[0, 0, Math.PI / 4]}>
        <octahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial
          color="#ffe2a0"
          emissive="#ffbe4a"
          emissiveIntensity={1.6}
          metalness={0.7}
          roughness={0.2}
        />
      </mesh>

      {Array.from({ length: PETAL_COUNT }, (_, i) => (
        <group
          key={`p${i}`}
          ref={(node) => {
            petals.current[i] = node;
          }}
        >
          <mesh geometry={PETAL_GEOMETRY} material={petalMaterial} position={[0, 0.36, i % 2 === 0 ? 0.035 : -0.025]} />
        </group>
      ))}
      {Array.from({ length: PETAL_COUNT }, (_, i) => (
        <group
          key={`s${i}`}
          ref={(node) => {
            petals.current[i + PETAL_COUNT] = node;
          }}
        >
          <mesh geometry={RAY_GEOMETRY} material={rayMaterial} position={[0, 0.24, i % 2 === 0 ? -0.03 : 0.035]} />
        </group>
      ))}

      <pointLight ref={point} color="#ffd27a" intensity={0} distance={13} decay={2} position={[0, 0.1, 0.5]} />
    </group>
  );
}
