import { useMemo } from 'react';
import * as THREE from 'three';
import { mulberry32, range } from '../lib/random';

/** Midnight snowfield, soft mounds and layered distant pine silhouettes. */
export function Backdrop() {
  const pines = useMemo(() => {
    const random = mulberry32(771);
    return Array.from({ length: 30 }, () => {
      // Rear arc only: pines must never sit between the camera and the diorama.
      const angle = range(random, Math.PI * 1.02, Math.PI * 1.98);
      const radius = range(random, 15, 30);
      const height = range(random, 6, 13);
      return {
        x: Math.cos(angle) * radius,
        z: Math.sin(angle) * radius - 3,
        height,
        width: height * range(random, 0.34, 0.46),
        color: random() > 0.5 ? '#071226' : '#0a1a30',
      };
    });
  }, []);

  const mounds = useMemo(() => {
    const random = mulberry32(4411);
    return Array.from({ length: 12 }, (_, i) => {
      const angle = (i / 12) * Math.PI * 2 + range(random, -0.2, 0.2);
      const radius = range(random, 6.5, 12);
      return {
        x: Math.cos(angle) * radius,
        z: Math.sin(angle) * radius + 0.5,
        sx: range(random, 2.4, 4.8),
        sy: range(random, 0.3, 0.75),
        sz: range(random, 1.8, 3.2),
        rot: range(random, 0, Math.PI),
      };
    });
  }, []);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <circleGeometry args={[42, 48]} />
        <meshStandardMaterial color="#12203a" roughness={0.96} metalness={0} />
      </mesh>

      {mounds.map((m, i) => (
        <mesh
          key={i}
          position={[m.x, -0.25, m.z]}
          rotation={[0, m.rot, 0]}
          scale={[m.sx, m.sy, m.sz]}
          receiveShadow
        >
          <sphereGeometry args={[1, 20, 12]} />
          <meshStandardMaterial color="#1a2b47" roughness={1} metalness={0} />
        </mesh>
      ))}

      {pines.map((p, i) => (
        <group key={i} position={[p.x, 0, p.z]}>
          <mesh position={[0, p.height * 0.34, 0]}>
            <coneGeometry args={[p.width, p.height * 0.6, 7]} />
            <meshBasicMaterial color={p.color} fog />
          </mesh>
          <mesh position={[0, p.height * 0.62, 0]}>
            <coneGeometry args={[p.width * 0.72, p.height * 0.5, 7]} />
            <meshBasicMaterial color={p.color} fog />
          </mesh>
          <mesh position={[0, p.height * 0.86, 0]}>
            <coneGeometry args={[p.width * 0.44, p.height * 0.34, 7]} />
            <meshBasicMaterial color={p.color} fog />
          </mesh>
        </group>
      ))}

      {/* faint aurora-like wash above the horizon */}
      <mesh position={[0, 7.5, -26]}>
        <planeGeometry args={[70, 24]} />
        <meshBasicMaterial
          color="#12305e"
          transparent
          opacity={0.38}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          fog={false}
        />
      </mesh>
    </group>
  );
}
