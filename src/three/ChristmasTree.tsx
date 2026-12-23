import { useMemo } from 'react';
import * as THREE from 'three';
import { buildTreeData, TREE_BASE_Y, treeRadiusAt } from '../lib/christmasData';
import { FairyLights } from './FairyLights';
import { Ornaments } from './Ornaments';
import { Star } from './Star';
import { StarBurst } from './StarBurst';
import { useRuntime } from './runtime';

const UP = new THREE.Vector3(0, 1, 0);

/** Original procedural evergreen: trunk, tiered boughs, snow tips, garland, lights, ornaments and star. */
export function ChristmasTree() {
  const runtime = useRuntime();
  const tier = runtime.tier;
  const data = useMemo(() => buildTreeData(tier), [tier]);
  const castShadows = tier !== 'low';

  const { frondMatrices, snowMatrices, frondColors, garlandGeometry, frondGeometry, frondMaterial, snowGeometry, snowMaterial } =
    useMemo(() => {
      const frondGeometry = new THREE.ConeGeometry(0.3, 1, 5);
      const frondMaterial = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.82, flatShading: true });
      const snowGeometry = new THREE.SphereGeometry(1, 8, 6);
      const snowMaterial = new THREE.MeshStandardMaterial({ color: '#dbe6f4', roughness: 1 });
    const dummy = new THREE.Object3D();
    const q = new THREE.Quaternion();
    const dir = new THREE.Vector3();
    const frondMatrices: THREE.Matrix4[] = [];
    const snowMatrices: THREE.Matrix4[] = [];
    const frondColors: THREE.Color[] = [];
    for (const f of data.fronds) {
      dir.set(f.direction[0], f.direction[1], f.direction[2]).normalize();
      q.setFromUnitVectors(UP, dir);
      const len = f.length * 1.12;
      dummy.position.set(
        f.position[0] + dir.x * len * 0.5,
        f.position[1] + dir.y * len * 0.5,
        f.position[2] + dir.z * len * 0.5,
      );
      dummy.quaternion.copy(q);
      dummy.scale.set(f.width, len, f.width * 0.72);
      dummy.updateMatrix();
      frondMatrices.push(dummy.matrix.clone());
      frondColors.push(new THREE.Color(f.color));

      if (f.snow) {
        dummy.position.set(f.position[0] + dir.x * len * 0.86, f.position[1] + dir.y * len * 0.86, f.position[2] + dir.z * len * 0.86);
        dummy.quaternion.identity();
        dummy.scale.set(0.085 * f.width, 0.032, 0.07 * f.width);
        dummy.updateMatrix();
        snowMatrices.push(dummy.matrix.clone());
      }
    }
      const curve = new THREE.CatmullRomCurve3(data.garland.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
      const garlandGeometry = new THREE.TubeGeometry(curve, 200, 0.03, 6, false);
      return {
        frondMatrices,
        snowMatrices,
        frondColors,
        garlandGeometry,
        frondGeometry,
        frondMaterial,
        snowGeometry,
        snowMaterial,
      };
    }, [data]);

  return (
    <group>
      {/* trunk */}
      <mesh position={[0, TREE_BASE_Y * 0.85, 0]} castShadow={castShadows}>
        <cylinderGeometry args={[0.2, 0.32, TREE_BASE_Y * 1.8, 12]} />
        <meshStandardMaterial color="#3a2416" roughness={0.9} />
      </mesh>

      {/* dark inner cones give the tree a full, readable silhouette */}
      {[0, 1, 2, 3, 4].map((i) => {
        const y = TREE_BASE_Y + 0.72 + i * 0.83;
        const radius = treeRadiusAt(y) * 0.82;
        const height = 1.75 - i * 0.12;
        return (
          <mesh key={i} position={[0, y + height * 0.18, 0]} castShadow={castShadows} receiveShadow>
            <coneGeometry args={[radius, height, 14, 1, true]} />
            <meshStandardMaterial color={i % 2 ? '#0a3b2d' : '#0b4333'} roughness={0.92} side={THREE.DoubleSide} />
          </mesh>
        );
      })}

      {/* instanced drooping boughs */}
      <instancedMesh
        args={[frondGeometry, frondMaterial, frondMatrices.length]}
        castShadow={castShadows}
        receiveShadow
        ref={(mesh) => {
          if (!mesh) return;
          frondMatrices.forEach((m, i) => mesh.setMatrixAt(i, m));
          frondColors.forEach((c, i) => mesh.setColorAt(i, c));
          mesh.instanceMatrix.needsUpdate = true;
          if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        }}
      />

      {/* snow-dusted tips */}
      <instancedMesh
        args={[snowGeometry, snowMaterial, snowMatrices.length]}
        ref={(mesh) => {
          if (!mesh) return;
          snowMatrices.forEach((m, i) => mesh.setMatrixAt(i, m));
          mesh.instanceMatrix.needsUpdate = true;
        }}
      />

      {/* gold spiral garland */}
      <mesh geometry={garlandGeometry} castShadow={false}>
        <meshStandardMaterial color="#d9a64b" emissive="#6b4512" emissiveIntensity={0.4} metalness={0.85} roughness={0.32} />
      </mesh>

      <FairyLights lights={data.lights} enabled={tier !== 'low'} />
      <Ornaments ornaments={data.ornaments} enabled={tier !== 'low'} />
      <Star />
      <StarBurst count={tier === 'low' ? 110 : tier === 'mid' ? 190 : 300} />

      {/* tree-top is at TREE_TOP_Y; star sits just above it (imported STAR_Y = 5.72) */}
    </group>
  );
}
