import { useMemo } from 'react';
import { classifyTier } from '../lib/tier';
import type { Tier, TierInput } from '../lib/showTypes';

function supportsWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function hasWebGL2(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return false;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
    // Software rasterizers (SwiftShader, llvmpipe) are treated as low tier.
    return !/swiftshader|llvmpipe|software/i.test(renderer);
  } catch {
    return false;
  }
}

function readOverride(): Tier | null {
  try {
    const value = new URLSearchParams(window.location.search).get('tier');
    return value === 'low' || value === 'mid' || value === 'high' ? value : null;
  } catch {
    return null;
  }
}

export interface DeviceInfo {
  tier: Tier;
  webglAvailable: boolean;
  override: Tier | null;
}

/** Pick one performance tier per page load from device hints and the ?tier= debug override. */
export function useDeviceTier(): DeviceInfo {
  return useMemo<DeviceInfo>(() => {
    const webglAvailable = supportsWebGL();
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    const override = readOverride();
    const input: TierInput = {
      saveData: Boolean(nav.connection?.saveData),
      coarsePointer: window.matchMedia('(pointer: coarse)').matches,
      width: window.innerWidth,
      hardwareConcurrency: nav.hardwareConcurrency,
      deviceMemory: nav.deviceMemory,
      webgl2: webglAvailable ? hasWebGL2() : false,
      override,
    };
    return { tier: classifyTier(input), webglAvailable, override };
  }, []);
}
