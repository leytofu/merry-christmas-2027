import { COPY } from '../lib/story';

/** Midnight loading card with a gold thread and honest text label. */
export function LoadingScreen() {
  return (
    <section className="loading" role="status" aria-live="polite" aria-label={COPY.loading}>
      <div className="loading__inner">
        <span className="loading__star" aria-hidden="true" />
        <p className="loading__title">{COPY.title}</p>
        <p className="loading__label">{COPY.loading}</p>
        <div className="loading__thread" aria-hidden="true">
          <span />
        </div>
      </div>
    </section>
  );
}
