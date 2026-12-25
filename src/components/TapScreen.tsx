import { COPY } from '../lib/story';

/** Opening lockup; the button click unlocks audio and starts the show. */
export function TapScreen({ onStart }: { onStart: () => void }) {
  return (
    <section className="tap" aria-labelledby="tap-title">
      <div className="tap__inner">
        <p className="tap__eyebrow">Merry Christmas 2026</p>
        <h1 id="tap-title" className="tap__title">
          {COPY.title}
        </h1>
        <button type="button" className="tap__button" onClick={onStart}>
          {COPY.tap}
        </button>
      </div>
    </section>
  );
}
