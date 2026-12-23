import { useMemo } from 'react';
import { splitGreeting } from '../lib/greeting';
import { COPY, phaseAtLeast } from '../lib/story';
import type { ShowPhase } from '../lib/showTypes';

interface GreetingProps {
  phase: ShowPhase;
  reducedMotion: boolean;
  replayVisible: boolean;
  onReplay: () => void;
}

/** Semantic overlay: letter-by-letter headline, Namamasko po!, the English meaning and Replay. */
export function GreetingOverlay({ phase, reducedMotion, replayVisible, onReplay }: GreetingProps) {
  const letters = useMemo(() => splitGreeting(COPY.greeting), []);
  const classes = [
    'greeting',
    phaseAtLeast(phase, 'greeting') ? 'is-greeting-on' : '',
    phaseAtLeast(phase, 'namamasko') ? 'is-namamasko-on' : '',
    phaseAtLeast(phase, 'meaning') ? 'is-meaning-on' : '',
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
        <p className="greeting__meaning">{COPY.meaning}</p>

        {replayVisible ? (
          <div className="greeting__actions">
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
            {reducedMotion ? <p className="greeting__reduced">{COPY.reducedNote}</p> : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
