import { useMemo } from 'react';
import { Gift } from './Gift';
import { useRuntime } from './runtime';

/** Festive pile of wrapped presents tucked neatly around the base of the tree. */
export function GiftPile() {
  const runtime = useRuntime();
  const palette = [
    { color: '#b83e3a', ribbon: '#f2c56b' },
    { color: '#14654c', ribbon: '#f8f0df' },
    { color: '#f0e5cf', ribbon: '#b83e3a' },
    { color: '#2f5e8a', ribbon: '#ffe2a4' },
    { color: '#8b2f45', ribbon: '#f2c56b' },
  ];
  const pile = useMemo(
    () => [
      { pos: [-1.05, 0, 0.45], size: [0.5, 0.38, 0.46], rot: 0.2, style: 3 },
      { pos: [0.95, 0, 0.42], size: [0.46, 0.52, 0.44], rot: -0.25, style: 0 },
      { pos: [0.22, 0, 0.25], size: [0.62, 0.34, 0.5], rot: 0.1, style: 1 },
      { pos: [-0.48, 0, 0.05], size: [0.42, 0.44, 0.42], rot: 0.35, style: 2 },
      { pos: [1.45, 0, -0.12], size: [0.46, 0.36, 0.42], rot: 0.5, style: 4 },
      { pos: [-1.62, 0, -0.1], size: [0.4, 0.34, 0.38], rot: -0.3, style: 1 },
      { pos: [0.16, 0.34, 0.24], size: [0.34, 0.26, 0.3], rot: 0.6, style: 0 },
      { pos: [1.85, 0, 0.55], size: [0.42, 0.36, 0.4], rot: -0.4, style: 2 },
    ],
    [],
  );
  const shadow = runtime.tier !== 'low';

  return (
    <group>
      {pile.map((g, i) => (
        <Gift
          key={i}
          position={g.pos as [number, number, number]}
          rotation={[0, g.rot, 0]}
          size={g.size as [number, number, number]}
          color={palette[g.style].color}
          ribbon={palette[g.style].ribbon}
          shadow={shadow}
        />
      ))}
    </group>
  );
}
