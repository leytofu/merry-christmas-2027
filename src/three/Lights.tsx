import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { PointLight } from 'three';
import { STAR_Y } from '../lib/camera';
import { useRuntime } from './runtime';

/** Key, cool rim, and practical lights whose intensity follows the timeline. */
export function Lights() {
  const runtime = useRuntime();
  const lantern = useRef<PointLight>(null);
  const star = useRef<PointLight>(null);
  const treeGlow = useRef<PointLight>(null);
  const shadowSize = runtime.tier === 'high' ? 2048 : 1024;
  const castShadows = runtime.tier !== 'low';

  useFrame(() => {
    const flicker = runtime.tier === 'low' ? 0 : Math.sin(runtime.elapsed * 7.3) * 0.035;
    if (lantern.current) lantern.current.intensity = runtime.lantern * (26 + flicker * 10);
    if (treeGlow.current) treeGlow.current.intensity = 0.6 + runtime.tree * 15 + runtime.finale * 2;
    if (star.current) {
      star.current.intensity = runtime.star * (34 + Math.sin(runtime.elapsed * 2.1) * 3) + runtime.burst * 12;
    }
  });

  return (
    <>
      <ambientLight intensity={0.28} color="#8ea4d4" />
      <hemisphereLight args={['#8ea9de', '#0a1220', 0.58]} />

      <directionalLight
        color="#ffd9ae"
        intensity={2.45}
        position={[5, 9.5, 7]}
        castShadow={castShadows}
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={8}
        shadow-camera-bottom={-3}
        shadow-camera-near={1}
        shadow-camera-far={28}
      />
      <directionalLight color="#6f9cff" intensity={1.65} position={[-6.5, 5.5, -7]} />
      <directionalLight color="#ffc98a" intensity={0.55 + runtime.workshop * 0.55} position={[-3, 3, 5]} />

      <pointLight ref={lantern} position={[-2.8, 1.68, 0.72]} color="#ffb45f" intensity={0} distance={11} decay={2} />
      <pointLight ref={treeGlow} position={[0, 2.7, 1.7]} color="#ffd7a0" intensity={0.6} distance={11} decay={2} />
      <pointLight ref={star} position={[0, STAR_Y + 0.2, 0.4]} color="#ffd27a" intensity={0} distance={14} decay={2} />
    </>
  );
}
