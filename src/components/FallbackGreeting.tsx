import { useState } from 'react';
import { getAudioEngine } from '../lib/audioEngine';
import { COPY } from '../lib/story';
import { SiteFooter } from './SiteFooter';

interface FallbackProps {
  voiceUrl?: string;
  muted: boolean;
  onMutedChange: (muted: boolean) => void;
}

/** Static midnight greeting shown when WebGL is unavailable or the context is lost. */
export function FallbackGreeting({ voiceUrl, muted, onMutedChange }: FallbackProps) {
  const [started, setStarted] = useState(() => getAudioEngine().isMusicStarted);

  const playMusic = () => {
    const engine = getAudioEngine();
    if (!started) {
      engine.startMusic();
      if (voiceUrl) engine.setVoice(voiceUrl);
      setStarted(true);
    }
    engine.setMuted(muted);
  };

  const toggleMute = () => {
    const engine = getAudioEngine();
    const next = engine.toggleMute();
    onMutedChange(next);
  };

  return (
    <section className="fallback" aria-labelledby="fallback-title">
      <div className="fallback__inner">
        <p className="fallback__eyebrow">A Christmas Wish · 2026</p>
        <h1 id="fallback-title" className="fallback__title">
          {COPY.greeting}
        </h1>
        <p className="fallback__namamasko">{COPY.namamasko}</p>
        <p className="fallback__meaning">{COPY.meaning}</p>
        <p className="fallback__note">
          The 3D scene could not start on this device, so here is the greeting in its calm, static form.
        </p>
        <div className="fallback__actions">
          {!started ? (
            <button type="button" className="replay" onClick={playMusic}>
              Play music
            </button>
          ) : (
            <button type="button" className="replay" aria-pressed={muted} onClick={toggleMute}>
              {muted ? 'Unmute sound' : 'Mute sound'}
            </button>
          )}
          <a className="fallback__link" href="#credits">
            Credits
          </a>
        </div>
      </div>
      <div id="credits" className="fallback__credits">
        <SiteFooter />
      </div>
    </section>
  );
}
