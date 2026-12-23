import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { LightDatum } from '../lib/christmasData';
import { useRuntime } from './runtime';

const DUMMY = new THREE.Object3D();

function smoothstep(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/** Warm fairy lights wrapped in a spiral; flicker awake as the lights dwarf fixes them. */
export function FairyLights({ lights, enabled }: { lights: LightDatum[]; enabled: boolean }) {
  const runtime = useRuntime();
  const mesh = useRef<THREE.InstancedMesh>(null);
  const scratch = useMemo(() => new THREE.Color(), []);
  const bases = useMemo(() => lights.map((l) => new THREE.Color(l.color)), [lights]);
  const geometry = useMemo(() => new THREE.SphereGeometry(1, 10, 8), []);
  const material = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false, color: '#ffffff' }), []);

  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    lights.forEach((l, i) => {
      DUMMY.position.set(l.pos[0], l.pos[1], l.pos[2]);
      DUMMY.scale.setScalar(0.075);
      DUMMY.updateMatrix();
      m.setMatrixAt(i, DUMMY.matrix);
      m.setColorAt(i, scratch.set('#1a1206'));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [lights, scratch]);

  useFrame(() => {
    const m = mesh.current;
    if (!m || !m.instanceColor) return;
    const { tree, elapsed, lightsFix } = runtime;
    for (let i = 0; i < lights.length; i++) {
      const l = lights[i];
      const on = smoothstep(l.heightT * 0.9, l.heightT * 0.9 + 0.08, tree);
      // Low lights stutter awake while the lights dwarf untangles the coil.
      const stutter =
        enabled && l.heightT < 0.26 && lightsFix < 0.98
          ? 0.5 + 0.5 * Math.sin(elapsed * (9 + l.seed * 12) + l.seed * 40)
          : 1;
      const twinkle = enabled ? 0.86 + 0.14 * Math.sin(elapsed * 2.4 + i * 1.7) : 1;
      const brightness = 0.045 + on * stutter * twinkle * 2.9;
      scratch.copy(bases[i]).multiplyScalar(brightness);
      m.setColorAt(i, scratch);
    }
    m.instanceColor.needsUpdate = true;
  });

  return <instancedMesh key={lights.length} ref={mesh} args={[geometry, material, lights.length]} frustumCulled={false} />;
}
