import type { ShowPhase } from '../lib/showTypes';

/** Cinema bars that frame the intro and tree rise, then ease away for the greeting. */
export function Letterbox({ phase }: { phase: ShowPhase }) {
  const framed = phase === 'intro' || phase === 'workshop' || phase === 'reveal' || phase === 'star';
  return (
    <div className={`letterbox ${framed ? 'is-on' : ''}`} aria-hidden="true">
      <span className="letterbox__bar letterbox__bar--top" />
      <span className="letterbox__bar letterbox__bar--bottom" />
    </div>
  );
}
