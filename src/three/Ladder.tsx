import { useMemo } from 'react';
import * as THREE from 'three';
import { useRuntime } from './runtime';

/** Wooden ladder leaning on the right side of the tree. */
export function Ladder() {
  const runtime = useRuntime();
  const shadow = runtime.tier !== 'low';
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: '#6d4426', roughness: 0.82 }), []);
  const rungs = useMemo(() => Array.from({ length: 9 }, (_, i) => 0.28 + i * 0.33), []);

  return (
    <group position={[2.02, 0, 0.42]} rotation={[-0.09, 0, 0.335]}>
      {[-0.28, 0.28].map((x) => (
        <mesh key={x} position={[x, 1.62, 0]} castShadow={shadow} material={wood}>
          <boxGeometry args={[0.075, 3.3, 0.075]} />
        </mesh>
      ))}
      {rungs.map((y) => (
        <mesh key={y} position={[0, y, 0]} castShadow={shadow} material={wood}>
          <boxGeometry args={[0.62, 0.055, 0.07]} />
        </mesh>
      ))}
      {/* feet */}
      {[-0.28, 0.28].map((x) => (
        <mesh key={`foot${x}`} position={[x, 0.03, 0.06]} material={wood}>
          <boxGeometry args={[0.12, 0.06, 0.24]} />
        </mesh>
      ))}
    </group>
  );
}
