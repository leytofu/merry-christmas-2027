import { DWARFS } from '../lib/story';
import { Dwarf } from './Dwarf';

/** The full cast of six storybook dwarfs. Props and positions live in the story roster. */
export function DwarfCast() {
  return (
    <group>
      {DWARFS.map((spec) => (
        <Dwarf key={spec.id} spec={spec} />
      ))}
    </group>
  );
}
