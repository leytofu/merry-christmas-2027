import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrnamentDatum } from '../lib/christmasData';
import { useRuntime } from './runtime';

const SPHERE = new THREE.SphereGeometry(0.135, 16, 12);

function smoothstep(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/** Glass and matte baubles that light up in height order as the reveal wave climbs. */
export function Ornaments({ ornaments, enabled }: { ornaments: OrnamentDatum[]; enabled: boolean }) {
  const runtime = useRuntime();
  const group = useRef<THREE.Group>(null);

  const materials = useMemo(
    () =>
      ornaments.map(
        (o, i) =>
          new THREE.MeshStandardMaterial({
            color: new THREE.Color(o.color),
            roughness: i % 3 === 0 ? 0.55 : 0.2,
            metalness: i % 3 === 0 ? 0.1 : 0.45,
            emissive: new THREE.Color(o.color),
            emissiveIntensity: 0,
          }),
      ),
    [ornaments],
  );

  useEffect(() => () => materials.forEach((m) => m.dispose()), [materials]);

  useFrame(() => {
    if (!group.current) return;
    const { tree, elapsed } = runtime;
    const children = group.current.children;
    for (let i = 0; i < ornaments.length; i++) {
      const o = ornaments[i];
      const pop = smoothstep(o.heightT * 0.92, o.heightT * 0.92 + 0.07, tree);
      const mesh = children[i];
      if (!mesh) continue;
      const s = o.scale * (0.001 + pop * (1 + 0.18 * Math.sin(pop * Math.PI)));
      mesh.scale.set(s * (o.shape === 'drop' ? 0.85 : 1), s * (o.shape === 'drop' ? 1.32 : 1), s);
      mesh.visible = pop > 0.01;
      const sparkle = enabled ? 0.12 * Math.sin(elapsed * 1.9 + o.seed * 30) : 0;
      materials[i].emissiveIntensity = pop * (0.5 + 0.42 * Math.max(0, sparkle + 0.3));
    }
  });

  return (
    <group ref={group}>
      {ornaments.map((o, i) => (
        <mesh key={i} position={o.pos} material={materials[i]} geometry={SPHERE} visible={false} />
      ))}
    </group>
  );
}
