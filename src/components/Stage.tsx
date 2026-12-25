import { useEffect, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { ACESFilmicToneMapping, PCFShadowMap } from 'three';
import { TIER_CONFIG } from '../lib/tier';
import type { LayoutInfo, ShowPhase } from '../lib/showTypes';
import { Backdrop } from '../three/Backdrop';
import { ChristmasTree } from '../three/ChristmasTree';
import { GiftPile } from '../three/GiftPile';
import { GoldDust } from '../three/GoldDust';
import { Lights } from '../three/Lights';
import { PostFX } from '../three/PostFX';
import { RuntimeContext, type ShowRuntime } from '../three/runtime';
import { SantaCatCast } from '../three/SantaCatCast';
import { ShowDirector } from '../three/ShowDirector';
import { Snowfall } from '../three/Snowfall';
import { WorkshopProps } from '../three/WorkshopProps';

interface StageProps {
  runtime: ShowRuntime;
  layout: LayoutInfo;
  layoutKey: string;
  runId: number;
  skipSeq: number;
  playing: boolean;
  onPhase: (phase: ShowPhase) => void;
  onComplete: () => void;
  onReady: () => void;
  onContextLost: () => void;
}

function Scene({
  runtime,
  layout,
  layoutKey,
  runId,
  skipSeq,
  playing,
  onPhase,
  onComplete,
  onReady,
}: Omit<StageProps, 'onContextLost'>) {
  const gl = useThree((state) => state.gl);
  const config = TIER_CONFIG[runtime.tier];

  useEffect(() => {
    // No EffectComposer on low tier, so the renderer's own ACES curve applies there.
    if (!config.composer || config.composer === 'css') {
      gl.toneMapping = ACESFilmicToneMapping;
      gl.toneMappingExposure = 1.08;
    }
  }, [gl, config.composer]);

  return (
    <>
      <fogExp2 attach="fog" args={['#071226', 0.026]} />
      <RuntimeContext.Provider value={runtime}>
        <Lights />
        <Backdrop />
        <ChristmasTree />
        <SantaCatCast />
        <GiftPile />
        <WorkshopProps />
        <Snowfall count={config.snow} />
        <GoldDust count={config.dust} />
        <PostFX />
        <ShowDirector
          layout={layout}
          layoutKey={layoutKey}
          runId={runId}
          skipSeq={skipSeq}
          playing={playing}
          onPhase={onPhase}
          onComplete={onComplete}
          onReady={onReady}
        />
      </RuntimeContext.Provider>
    </>
  );
}

/** R3F canvas plus the DOM-free 3D scene. Decorative: all words live in the overlays. */
export function Stage({ onContextLost, ...props }: StageProps) {
  const { runtime } = props;
  const config = TIER_CONFIG[runtime.tier];
  const onLostRef = useRef(onContextLost);
  onLostRef.current = onContextLost;

  return (
    <Canvas
      dpr={config.dpr}
      shadows={config.shadows ? 'percentage' : false}
      frameloop={runtime.reducedMotion ? 'demand' : 'always'}
      camera={{ fov: 32, near: 0.1, far: 120, position: [0, 3.2, 22] }}
      gl={{
        antialias: config.antialias,
        alpha: true,
        stencil: false,
        powerPreference: runtime.tier === 'high' ? 'high-performance' : 'default',
      }}
      onCreated={({ gl }) => {
        gl.shadowMap.type = PCFShadowMap;
        gl.shadowMap.enabled = config.shadows;
        gl.toneMapping = ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.08;
        gl.domElement.addEventListener('webglcontextlost', (event) => {
          event.preventDefault();
          console.warn('WebGL context lost; switching to the static greeting.');
          onLostRef.current();
        });
      }}
    >
      <Scene {...props} />
    </Canvas>
  );
}
