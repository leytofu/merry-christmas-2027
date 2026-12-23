import type { ThreeElements } from '@react-three/fiber';
import type { Vec3 } from '../lib/showTypes';

type GiftProps = ThreeElements['group'] & {
  size?: Vec3;
  color: string;
  ribbon: string;
  shadow?: boolean;
};

/** Wrapped present with crossed ribbon and a two-loop bow. */
export function Gift({ size = [0.5, 0.42, 0.5], color, ribbon, shadow = true, ...props }: GiftProps) {
  const [w, h, d] = size;
  const band = Math.min(w, d) * 0.17;
  return (
    <group {...props}>
      <mesh position={[0, h / 2, 0]} castShadow={shadow} receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={color} roughness={0.62} metalness={0.06} />
      </mesh>
      {/* ribbons wrapped around the box */}
      <mesh position={[0, h / 2, 0]} castShadow={false}>
        <boxGeometry args={[band, h + 0.015, d + 0.015]} />
        <meshStandardMaterial color={ribbon} roughness={0.38} metalness={0.35} />
      </mesh>
      <mesh position={[0, h / 2, 0]} castShadow={false}>
        <boxGeometry args={[w + 0.015, h + 0.015, band]} />
        <meshStandardMaterial color={ribbon} roughness={0.38} metalness={0.35} />
      </mesh>
      {/* bow loops and knot */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * w * 0.14, h + 0.06, 0]} rotation={[Math.PI / 2, side * 0.55, 0]} castShadow={false}>
          <torusGeometry args={[w * 0.16, band * 0.36, 8, 14, Math.PI * 1.5]} />
          <meshStandardMaterial color={ribbon} roughness={0.36} metalness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, h + 0.045, 0]}>
        <sphereGeometry args={[band * 0.55, 10, 8]} />
        <meshStandardMaterial color={ribbon} roughness={0.4} metalness={0.3} />
      </mesh>
    </group>
  );
}

export const GIFT_STYLES: Record<string, { color: string; ribbon: string }> = {
  gift1: { color: '#a83232', ribbon: '#f2c56b' },
  gift2: { color: '#14654c', ribbon: '#ffe2a4' },
  gift3: { color: '#efe4cd', ribbon: '#b83e3a' },
};
