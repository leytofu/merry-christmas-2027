import { useMemo } from 'react';
import { splitGreeting } from '../lib/greeting';
import { COPY, phaseAtLeast } from '../lib/story';
import type { ShowPhase } from '../lib/showTypes';

interface GreetingProps {
  phase: ShowPhase;
  reducedMotion: boolean;
  replayVisible: boolean;
  onReplay: () => void;
  onOpenQr: () => void;
  qrButtonRef?: React.RefObject<HTMLButtonElement | null>;
}

/** Semantic overlay: letter-by-letter headline, Namamasko po!, GCash QR trigger and Replay. */
export function GreetingOverlay({
  phase,
  reducedMotion,
  replayVisible,
  onReplay,
  onOpenQr,
  qrButtonRef,
}: GreetingProps) {
  const letters = useMemo(() => splitGreeting(COPY.greeting), []);
  const classes = [
    'greeting',
    phaseAtLeast(phase, 'greeting') ? 'is-greeting-on' : '',
    phaseAtLeast(phase, 'namamasko') ? 'is-namamasko-on' : '',
    phaseAtLeast(phase, 'final') ? 'is-final-on' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section className={classes} aria-label="Christmas greeting">
      <div className="greeting__panel">
        <h1 className="greeting__title">
          <span className="sr-only">{COPY.greeting}</span>
          <span className="greeting__letters" aria-hidden="true">
            {letters.map((letter) =>
              letter.isSpace ? (
                <span key={letter.index} className="greeting__space" style={{ ['--i' as string]: letter.index }}>
                  {' '}
                </span>
              ) : (
                <span
                  key={letter.index}
                  className="greeting__letter"
                  style={{ ['--i' as string]: letter.index }}
                >
                  {letter.char}
                </span>
              ),
            )}
          </span>
        </h1>

        <p className="greeting__namamasko">{COPY.namamasko}</p>

        {replayVisible ? (
          <div className="greeting__actions">
            <div className="greeting__buttons">
              <button ref={qrButtonRef} type="button" className="qr-trigger" onClick={onOpenQr}>
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
                  <path
                    d="M4 4h6v6H4V4zm10 0h6v6h-6V4zM4 14h6v6H4v-6zm10 2h2v4h-2v-4zm4-2h2v2h-2v-2zm0 4h2v2h-2v-2zm-4-4h2v2h-2v-2z"
                    fill="currentColor"
                  />
                </svg>
                {COPY.qrShow}
              </button>
              <button type="button" className="replay" onClick={onReplay}>
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
                  <path
                    d="M12 5a7 7 0 1 1-6.65 4.8M12 5l-2.6-2.4M12 5 9.4 7.4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {COPY.replay}
              </button>
            </div>
            {reducedMotion ? <p className="greeting__reduced">{COPY.reducedNote}</p> : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
