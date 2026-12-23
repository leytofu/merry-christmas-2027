import { COPY } from '../lib/story';

/** Opening lockup; the button click unlocks audio and starts the show. */
export function TapScreen({ onStart }: { onStart: () => void }) {
  return (
    <section className="tap" aria-labelledby="tap-title">
      <div className="tap__inner">
        <p className="tap__eyebrow">Merry Christmas 2027</p>
        <h1 id="tap-title" className="tap__title">
          {COPY.title}
        </h1>
        <p className="tap__sub">
          Six little dwarfs, one emerald tree, and a Filipino Christmas greeting.
        </p>
        <button type="button" className="tap__button" onClick={onStart}>
          {COPY.tap}
        </button>
        <p className="tap__helper">{COPY.tapHelper}</p>
      </div>
    </section>
  );
}
