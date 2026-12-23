import { ToneMappingMode } from 'postprocessing';
import { Bloom, DepthOfField, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing';
import { useRuntime } from './runtime';

/**
 * Bloom and friends only where the device can afford them. EffectComposer turns off
 * the renderer's own tone mapping, so the ToneMapping effect restores the filmic curve.
 */
export function PostFX() {
  const { tier, reducedMotion } = useRuntime();
  if (reducedMotion || tier === 'low') return null;

  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Bloom
        luminanceThreshold={0.82}
        luminanceSmoothing={0.26}
        intensity={tier === 'high' ? 1.05 : 0.85}
        mipmapBlur
        radius={0.72}
      />
      {tier === 'high' ? <DepthOfField focusDistance={0.11} focalLength={0.032} bokehScale={2.1} height={480} /> : null}
      <Vignette eskil={false} offset={0.22} darkness={0.62} />
    </EffectComposer>
  );
}
