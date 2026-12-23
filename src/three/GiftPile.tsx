import { useMemo } from 'react';
import { GIFT_STYLES, Gift } from './Gift';
import { DWARFS } from '../lib/story';
import { useRuntime } from './runtime';

/** Glimpse targets for the three carried gifts plus a pile of smaller presents at the base. */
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
      { pos: [-0.95, 0, 0.35], size: [0.5, 0.38, 0.46], rot: 0.2, style: 3 },
      { pos: [0.78, 0, 0.3], size: [0.44, 0.52, 0.44], rot: -0.25, style: 0 },
      { pos: [0.3, 0, 0.05], size: [0.62, 0.34, 0.5], rot: 0.1, style: 1 },
      { pos: [-0.45, 0, -0.15], size: [0.4, 0.44, 0.4], rot: 0.35, style: 2 },
      { pos: [1.25, 0, -0.25], size: [0.46, 0.36, 0.42], rot: 0.5, style: 4 },
      { pos: [-1.45, 0, -0.25], size: [0.38, 0.32, 0.36], rot: -0.3, style: 1 },
      { pos: [0.22, 0.34, 0.05], size: [0.34, 0.26, 0.3], rot: 0.6, style: 0 },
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
      {DWARFS.filter((d) => d.gift).map((d) => {
        const style = GIFT_STYLES[d.id];
        const size = d.gift!.size;
        const target = d.gift!.target;
        return (
          <group
            key={d.id}
            position={[target.x, 0, target.z]}
            rotation={[0, target.rotY, 0]}
            visible={false}
            ref={(node) => {
              if (node) runtime.placedGifts[d.id] = node;
              else delete runtime.placedGifts[d.id];
            }}
          >
            <Gift size={[size, size * 0.82, size]} color={style.color} ribbon={style.ribbon} shadow={shadow} />
          </group>
        );
      })}
    </group>
  );
}
