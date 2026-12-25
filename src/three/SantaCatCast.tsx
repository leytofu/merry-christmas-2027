import { CATS } from '../lib/story';
import { CardboardElfKitten, PaperSantaKitten } from './RefCloneCats';
import { SantaCat } from './SantaCat';

/** Five-cat Christmas meme squad: 3 plush Santa cats + 2 cloned viral TikTok cardboard-costume kittens. */
export function SantaCatCast() {
  return (
    <group name="santa-cat-cast">
      {CATS.map((spec) => {
        if (spec.id === 'paperSanta') return <PaperSantaKitten key={spec.id} spec={spec} />;
        if (spec.id === 'cardboardElf') return <CardboardElfKitten key={spec.id} spec={spec} />;
        return <SantaCat key={spec.id} spec={spec} />;
      })}
    </group>
  );
}
