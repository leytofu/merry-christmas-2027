import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { STAR_Y } from '../lib/camera';
import { mulberry32, range } from '../lib/random';
import { useRuntime } from './runtime';

/** Short-lived golden burst released when the star finishes opening. */
export function StarBurst({ count }: { count: number }) {
  const runtime = useRuntime();
  const points = useRef<THREE.Points>(null);

  const { dirs, speeds, colors } = useMemo(() => {
    const random = mulberry32(1225);
    const dirs = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const warm = [new THREE.Color('#ffe6ad'), new THREE.Color('#ffc861'), new THREE.Color('#ff9e4a'), new THREE.Color('#fff6e0')];
    for (let i = 0; i < count; i++) {
      const theta = range(random, 0, Math.PI * 2);
      const z = range(random, -1, 1);
      const r = Math.sqrt(Math.max(0, 1 - z * z));
      let dx = Math.cos(theta) * r;
      let dy = Math.sin(theta) * r * 0.75 + 0.18;
      let dz = z * 0.75 + 0.3;
      const len = Math.hypot(dx, dy, dz) || 1;
      dx /= len;
      dy /= len;
      dz /= len;
      dirs[i * 3] = dx;
      dirs[i * 3 + 1] = dy;
      dirs[i * 3 + 2] = dz;
      speeds[i] = range(random, 0.35, 1.25);
      const c = warm[Math.floor(random() * warm.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    return { dirs, speeds, colors };
  }, [count]);

  const material = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 0.11,
        map: null,
        vertexColors: true,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
        toneMapped: false,
      }),
    [],
  );

  useEffect(() => {
    runtime.burstMaterial = material;
    return () => {
      material.dispose();
      runtime.burstMaterial = null;
      runtime.burstPoints = null;
    };
  }, [material, runtime]);

  useFrame(() => {
    const pts = points.current;
    if (!pts) return;
    const progress = runtime.burst;
    if (progress <= 0.001 || progress >= 0.999) {
      pts.visible = false;
      material.opacity = 0;
      return;
    }
    pts.visible = true;
    material.opacity = Math.pow(Math.sin(Math.min(1, progress) * Math.PI), 0.65) * 0.95;
    const radius = 0.3 + Math.pow(progress, 0.55) * 4.4;
    const attr = pts.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < count; i++) {
      const s = speeds[i];
      const rad = radius * s;
      arr[i * 3] = dirs[i * 3] * rad;
      arr[i * 3 + 1] = STAR_Y + dirs[i * 3 + 1] * rad - progress * progress * 0.7 * s;
      arr[i * 3 + 2] = dirs[i * 3 + 2] * rad;
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={points} visible={false} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[new Float32Array(count * 3), 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <primitive object={material} attach="material" />
    </points>
  );
}
