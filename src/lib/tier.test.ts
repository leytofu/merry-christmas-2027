import { describe, expect, it } from 'vitest';
import { classifyTier, type TierInput } from './tier';

const base: TierInput = {
  saveData: false,
  coarsePointer: true,
  width: 390,
  hardwareConcurrency: 8,
  deviceMemory: 4,
  webgl2: true,
  override: null,
};

describe('classifyTier', () => {
  it('treats save-data as low even on a fast device', () => {
    expect(classifyTier({ ...base, width: 1440, coarsePointer: false, saveData: true })).toBe('low');
  });

  it('treats 4GB memory or fewer and 4 cores or fewer as low', () => {
    expect(classifyTier({ ...base, deviceMemory: 2 })).toBe('low');
    expect(classifyTier({ ...base, hardwareConcurrency: 4 })).toBe('low');
    expect(classifyTier({ ...base, deviceMemory: 4, hardwareConcurrency: 8 })).toBe('mid');
  });

  it('treats WebGL1-only devices as low', () => {
    expect(classifyTier({ ...base, webgl2: false, width: 1440, coarsePointer: false })).toBe('low');
  });

  it('keeps mid-range phones on mid when memory is unreported (Safari/Firefox)', () => {
    expect(classifyTier({ ...base, deviceMemory: undefined, hardwareConcurrency: 6 })).toBe('mid');
    expect(classifyTier({ ...base, deviceMemory: undefined, hardwareConcurrency: undefined })).toBe('mid');
  });

  it('uses high only for desktop-class signals', () => {
    expect(
      classifyTier({
        ...base,
        width: 1440,
        coarsePointer: false,
        hardwareConcurrency: 8,
        deviceMemory: undefined,
      }),
    ).toBe('high');
    expect(classifyTier({ ...base, width: 1440, coarsePointer: false, deviceMemory: 8 })).toBe('high');
    expect(classifyTier({ ...base, width: 1440, coarsePointer: false, deviceMemory: 4 })).toBe('mid');
  });

  it('lets a debug override win over every signal', () => {
    expect(classifyTier({ ...base, saveData: true, override: 'high' })).toBe('high');
    expect(classifyTier({ ...base, override: 'low' })).toBe('low');
  });
});
