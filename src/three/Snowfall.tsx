import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mulberry32, range } from '../lib/random';
import { useRuntime } from './runtime';

interface Flake {
  speed: number;
  sway: number;
  phase: number;
  baseX: number;
}

/** Tiered GPU points for drifting snow. Frozen into static flakes for reduced motion. */
export function Snowfall({ count }: { count: number }) {
  const runtime = useRuntime();
  const points = useRef<THREE.Points>(null);
  const { positions, flakes } = useMemo(() => {
    const random = mulberry32(999);
    const positions = new Float32Array(count * 3);
    const flakes: Flake[] = [];
    for (let i = 0; i < count; i++) {
      const x = range(random, -11, 11);
      positions[i * 3] = x;
      positions[i * 3 + 1] = range(random, 0, 10.5);
      positions[i * 3 + 2] = range(random, -5, 8.5);
      flakes.push({
        speed: range(random, 0.28, 0.85),
        sway: range(random, 0.15, 0.55),
        phase: range(random, 0, Math.PI * 2),
        baseX: x,
      });
    }
    return { positions, flakes };
  }, [count]);

  useFrame((_, delta) => {
    if (!points.current || runtime.reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const attr = points.current.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const t = runtime.elapsed;
    for (let i = 0; i < count; i++) {
      const flake = flakes[i];
      let y = arr[i * 3 + 1] - flake.speed * dt;
      if (y < 0) y += 10.5;
      arr[i * 3 + 1] = y;
      arr[i * 3] = flake.baseX + Math.sin(t * 0.55 + flake.phase) * flake.sway;
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#eef4ff"
        size={0.07}
        sizeAttenuation
        transparent
        opacity={0.82}
        depthWrite={false}
        fog
      />
    </points>
  );
}
