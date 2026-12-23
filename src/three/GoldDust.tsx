import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mulberry32, range } from '../lib/random';
import { useRuntime } from './runtime';

interface Mote {
  speed: number;
  phase: number;
  baseX: number;
  baseY: number;
  wobble: number;
}

/** Warm floating dust around the workshop floor and tree. */
export function GoldDust({ count }: { count: number }) {
  const runtime = useRuntime();
  const points = useRef<THREE.Points>(null);
  const { positions, motes } = useMemo(() => {
    const random = mulberry32(3131);
    const positions = new Float32Array(count * 3);
    const motes: Mote[] = [];
    for (let i = 0; i < count; i++) {
      const angle = range(random, 0, Math.PI * 2);
      const radius = range(random, 0.3, 4.6);
      const x = Math.cos(angle) * radius - 0.2;
      const y = range(random, 0.25, 6.4);
      const z = Math.sin(angle) * radius * 0.75 + 0.4;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      motes.push({
        speed: range(random, 0.06, 0.22),
        phase: range(random, 0, Math.PI * 2),
        baseX: x,
        baseY: y,
        wobble: range(random, 0.08, 0.28),
      });
    }
    return { positions, motes };
  }, [count]);

  useFrame((_, delta) => {
    if (!points.current || runtime.reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const attr = points.current.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const t = runtime.elapsed;
    for (let i = 0; i < count; i++) {
      const mote = motes[i];
      let y = arr[i * 3 + 1] + mote.speed * dt;
      if (y > 6.8) y -= 6.5;
      arr[i * 3 + 1] = y;
      arr[i * 3] = mote.baseX + Math.sin(t * 0.4 + mote.phase) * mote.wobble;
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#ffcf7a"
        size={0.055}
        sizeAttenuation
        transparent
        opacity={0.78}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}
