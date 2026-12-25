import { phaseAtLeast, REF_VIDEOS } from '../lib/story';
import type { ShowPhase } from '../lib/showTypes';

interface MemeVideoClipsProps {
  phase: ShowPhase;
  hidden: boolean;
  reducedMotion: boolean;
}

/**
 * Background-removed animated cutouts of the two viral reference kittens,
 * floating cleanly on the left and right sides of the Christmas tree.
 */
export function MemeVideoClips({ phase, hidden, reducedMotion }: MemeVideoClipsProps) {
  const visible = phaseAtLeast(phase, 'star') && !hidden;

  return (
    <aside
      className={`meme-clips${visible ? ' is-visible' : ''}${reducedMotion ? ' is-reduced' : ''}`}
      aria-hidden="true"
    >
      <div className="meme-clip meme-clip--left">
        <img src={REF_VIDEOS.paperSanta} alt="" decoding="async" />
      </div>
      <div className="meme-clip meme-clip--right">
        <img src={REF_VIDEOS.cardboardElf} alt="" decoding="async" />
      </div>
    </aside>
  );
}
