import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useRuntime } from './runtime';

/** Lantern post, crate, light coil and spare ribbons around the base of the tree. */
export function WorkshopProps() {
  const runtime = useRuntime();
  const glass = useRef<THREE.MeshStandardMaterial>(null);
  const coilGlow = useRef<THREE.MeshBasicMaterial>(null);
  const shadow = runtime.tier !== 'low';

  const glassWarm = useRef(new THREE.Color('#ffd489'));
  const glassDim = useRef(new THREE.Color('#3a2b1c'));

  useFrame(() => {
    if (glass.current) {
      glass.current.emissiveIntensity = 0.15 + runtime.lantern * 2.6;
      glass.current.color.copy(glassDim.current).lerp(glassWarm.current, Math.min(1, runtime.lantern + 0.15));
    }
    if (coilGlow.current) {
      const pulse = 0.35 + 0.65 * Math.abs(Math.sin(runtime.elapsed * 6));
      coilGlow.current.color.setRGB(1.4 * pulse * (0.4 + runtime.lightsFix), 0.95 * pulse * (0.4 + runtime.lightsFix), 0.4);
    }
  });

  return (
    <group>
      {/* lantern post */}
      <mesh position={[-3.18, 1.02, 0.5]} castShadow={shadow}>
        <cylinderGeometry args={[0.045, 0.06, 2.04, 8]} />
        <meshStandardMaterial color="#2b2a31" roughness={0.5} metalness={0.6} />
      </mesh>
      <mesh position={[-2.98, 2.02, 0.5]} castShadow={shadow}>
        <boxGeometry args={[0.46, 0.055, 0.055]} />
        <meshStandardMaterial color="#2b2a31" roughness={0.5} metalness={0.6} />
      </mesh>
      <mesh position={[-2.8, 1.9, 0.5]}>
        <cylinderGeometry args={[0.016, 0.016, 0.16, 6]} />
        <meshStandardMaterial color="#2b2a31" metalness={0.7} roughness={0.4} />
      </mesh>
      <group position={[-2.8, 1.68, 0.5]}>
        <mesh>
          <boxGeometry args={[0.24, 0.28, 0.24]} />
          <meshStandardMaterial
            ref={glass}
            color="#3a2b1c"
            emissive="#ffb45f"
            emissiveIntensity={0.15}
            roughness={0.25}
            transparent
            opacity={0.92}
          />
        </mesh>
        <mesh position={[0, 0.17, 0]}>
          <coneGeometry args={[0.2, 0.14, 4]} />
          <meshStandardMaterial color="#2b2a31" metalness={0.6} roughness={0.45} />
        </mesh>
        <mesh position={[0, -0.16, 0]}>
          <boxGeometry args={[0.26, 0.05, 0.26]} />
          <meshStandardMaterial color="#2b2a31" metalness={0.6} roughness={0.45} />
        </mesh>
        {[
          [-0.13, 0, 0],
          [0.13, 0, 0],
          [0, 0, 0.13],
          [0, 0, -0.13],
        ].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]}>
            <boxGeometry args={[0.024, 0.3, 0.024]} />
            <meshStandardMaterial color="#2b2a31" metalness={0.6} roughness={0.45} />
          </mesh>
        ))}
      </group>

      {/* crate */}
      <group position={[-2.72, 0.0, -0.06]} rotation={[0, 0.32, 0]}>
        <mesh position={[0, 0.31, 0]} castShadow={shadow} receiveShadow>
          <boxGeometry args={[0.88, 0.62, 0.68]} />
          <meshStandardMaterial color="#5e3d22" roughness={0.86} />
        </mesh>
        {[0.12, 0.5].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <boxGeometry args={[0.92, 0.055, 0.72]} />
            <meshStandardMaterial color="#3f2917" roughness={0.88} />
          </mesh>
        ))}
        {[-0.42, 0.42].map((x) => (
          <mesh key={x} position={[x, 0.31, 0]}>
            <boxGeometry args={[0.065, 0.62, 0.72]} />
            <meshStandardMaterial color="#3f2917" roughness={0.88} />
          </mesh>
        ))}
        {/* snow dusting on the lid */}
        <mesh position={[0, 0.635, 0]} scale={[0.4, 0.035, 0.3]}>
          <sphereGeometry args={[1, 12, 8]} />
          <meshStandardMaterial color="#d7e3f2" roughness={1} />
        </mesh>
      </group>

      {/* coil of string lights */}
      <group position={[-1.28, 0.04, 0.42]} rotation={[Math.PI / 2, 0, 0.3]}>
        {[0.24, 0.2, 0.16].map((r, i) => (
          <mesh key={r} position={[0, i * 0.035 - 0.035, 0]} rotation={[0, 0, i * 0.4]}>
            <torusGeometry args={[r, 0.034, 8, 28]} />
            <meshStandardMaterial color="#173a2e" roughness={0.6} />
          </mesh>
        ))}
      </group>
      {[
        [-1.5, 0.07, 0.6],
        [-1.08, 0.07, 0.62],
        [-1.3, 0.07, 0.7],
        [-1.2, 0.25, 0.52],
        [-1.36, 0.25, 0.52],
        [-1.28, 0.42, 0.5],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <sphereGeometry args={[0.045, 10, 8]} />
          <meshBasicMaterial ref={i === 0 ? coilGlow : undefined} color="#1a1308" toneMapped={false} />
        </mesh>
      ))}
      {/* plug block */}
      <mesh position={[-0.98, 0.09, 0.66]} rotation={[0, 0.4, 0]}>
        <boxGeometry args={[0.16, 0.12, 0.1]} />
        <meshStandardMaterial color="#25262c" roughness={0.5} />
      </mesh>

      {/* ribbon spool */}
      <mesh position={[-2.3, 0.12, 0.52]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.13, 0.13, 0.16, 16]} />
        <meshStandardMaterial color="#b83e3a" roughness={0.55} />
      </mesh>
    </group>
  );
}
