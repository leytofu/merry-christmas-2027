import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getAudioEngine } from './lib/audioEngine';
import { probeVoiceClip, VOICE_CLIP_NAME } from './lib/audioProbe';
import { getLayout } from './lib/camera';
import { VOICE_URL } from './lib/musicConfig';
import { MARKS } from './lib/story';
import type { ShowPhase, VoiceAssetState } from './lib/showTypes';
import { useDeviceTier } from './hooks/useDeviceTier';
import { useReducedMotion } from './hooks/useReducedMotion';
import { Controls } from './components/Controls';
import { FallbackGreeting } from './components/FallbackGreeting';
import { GcashQrPopup } from './components/GcashQrPopup';
import { GreetingOverlay } from './components/GreetingOverlay';
import { Letterbox } from './components/Letterbox';
import { LoadingScreen } from './components/LoadingScreen';
import { MemeVideoClips } from './components/MemeVideoClips';
import { Stage } from './components/Stage';
import { StageErrorBoundary } from './components/StageErrorBoundary';
import { TapScreen } from './components/TapScreen';
import { createRuntime } from './three/runtime';

type AppState = 'loading' | 'tap' | 'playing' | 'fallback';

function readLayout() {
  return getLayout(window.innerWidth, window.innerHeight);
}

function statusLine(phase: ShowPhase, state: AppState): string {
  if (state === 'fallback') return 'Static Christmas greeting.';
  if (phase === 'namamasko') return 'Namamasko po!';
  if (phase === 'final') return 'Namamasko po! QR code is open. Replay is available.';
  return '';
}

export default function App() {
  const reducedMotion = useReducedMotion();
  const { tier, webglAvailable } = useDeviceTier();
  const runtime = useMemo(() => createRuntime(), []);
  runtime.reducedMotion = reducedMotion;
  runtime.tier = tier;

  const [layout, setLayout] = useState(readLayout);
  const layoutKey = `${layout.width}x${layout.height}`;
  const [state, setState] = useState<AppState>(() => (webglAvailable ? 'loading' : 'fallback'));
  const [phase, setPhase] = useState<ShowPhase>('loading');
  const [runId, setRunId] = useState(0);
  const [skipSeq, setSkipSeq] = useState(0);
  const [muted, setMuted] = useState(false);
  const [voice, setVoice] = useState<VoiceAssetState>({ status: 'checking' });
  const [firstFrame, setFirstFrame] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  const [minElapsed, setMinElapsed] = useState(false);
  const [complete, setComplete] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [qrAnimateGift, setQrAnimateGift] = useState(false);
  const voiceRun = useRef<number | null>(null);
  const musicDropRun = useRef<number | null>(null);
  const qrAutoRun = useRef<number | null>(null);
  const showRef = useRef<HTMLDivElement>(null);
  const qrTriggerRef = useRef<HTMLButtonElement>(null);

  // Viewport + orientation tracking.
  useEffect(() => {
    let raf = 0;
    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setLayout(readLayout()));
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  // Loading gate: fonts, first WebGL frame and a short minimum beat. Audio never blocks it.
  useEffect(() => {
    let alive = true;
    const timer = window.setTimeout(() => {
      if (alive) setMinElapsed(true);
    }, 1150);
    const fonts = document.fonts?.ready ?? Promise.resolve();
    fonts
      .then(() => {
        if (alive) setFontsReady(true);
      })
      .catch(() => {
        if (alive) setFontsReady(true);
      });
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (state === 'loading' && firstFrame && fontsReady && minElapsed) setState('tap');
  }, [state, firstFrame, fontsReady, minElapsed]);

  // Probe the optional Namamasko clip once; missing files (or Vite's HTML fallback) are "absent".
  useEffect(() => {
    let alive = true;
    let objectUrl: string | undefined;
    probeVoiceClip(VOICE_URL).then((result) => {
      if (!alive) {
        if (result.objectUrl) URL.revokeObjectURL(result.objectUrl);
        return;
      }
      objectUrl = result.objectUrl;
      setVoice(result);
      if (result.status === 'absent') {
        console.info(
          `Optional voice clip "${VOICE_CLIP_NAME}" not found (${result.reason ?? 'missing'}); running without it.`,
        );
      }
    });
    return () => {
      alive = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  const handleStart = useCallback(() => {
    if (state !== 'tap') return;
    // Unlock audio silently inside the user gesture; music starts when the star opens!
    const engine = getAudioEngine();
    engine.setVoice(null);
    engine.primeMusic();
    voiceRun.current = null;
    musicDropRun.current = null;
    qrAutoRun.current = null;
    setComplete(false);
    setQrOpen(false);
    setRunId((id) => id + 1);
    setPhase('intro');
    setState('playing');
    requestAnimationFrame(() => showRef.current?.focus({ preventScroll: true }));
  }, [state]);

  const handleReplay = useCallback(() => {
    if (state !== 'playing' || phase !== 'final') return;
    const engine = getAudioEngine();
    engine.stopVoice();
    engine.stopMusic();
    engine.primeMusic();
    voiceRun.current = null;
    musicDropRun.current = null;
    qrAutoRun.current = null;
    setComplete(false);
    setQrOpen(false);
    setRunId((id) => id + 1);
    setPhase('intro');
    showRef.current?.focus({ preventScroll: true });
  }, [state, phase]);

  const handleOpenQr = useCallback(() => {
    setQrAnimateGift(false);
    setQrOpen(true);
  }, []);
  const handleCloseQr = useCallback(() => {
    setQrOpen(false);
    requestAnimationFrame(() => qrTriggerRef.current?.focus({ preventScroll: true }));
  }, []);

  const handleSkip = useCallback(() => {
    if (state !== 'playing' || phase === 'final') return;
    if (musicDropRun.current !== runId) {
      musicDropRun.current = runId;
      getAudioEngine().startMusic();
    }
    setSkipSeq((s) => s + 1);
  }, [state, phase, runId]);

  const toggleMute = useCallback(() => {
    const next = getAudioEngine().toggleMute();
    setMuted(next);
  }, []);

  const handlePhase = useCallback((next: ShowPhase) => {
    setPhase(next);
  }, []);

  // Start Pasko Na Naman right when the star opens (and cats pop up!), once per run.
  useEffect(() => {
    if (state !== 'playing' || musicDropRun.current === runId) return;
    if (phase === 'star' || (reducedMotion && phase === 'greeting')) {
      musicDropRun.current = runId;
      getAudioEngine().startMusic();
    }
  }, [state, phase, runId, reducedMotion]);

  // Auto-open the finale gift box -> GCash QR reveal once per show run.
  useEffect(() => {
    if (state !== 'playing' || phase !== 'final' || qrAutoRun.current === runId) return;
    qrAutoRun.current = runId;
    setQrAnimateGift(!reducedMotion);
    setQrOpen(true);
  }, [state, phase, runId, reducedMotion]);
  const handleComplete = useCallback(() => setComplete(true), []);
  const handleReady = useCallback(() => setFirstFrame(true), []);
  const handleFailure = useCallback(() => setState('fallback'), []);

  // Voice + ducking are triggered by phase, so replay and rebuilds never retrigger early.
  useEffect(() => {
    if (state !== 'playing' || phase !== 'namamasko') return;
    if (voice.status !== 'ready' || !voice.objectUrl || voiceRun.current === runId) return;
    voiceRun.current = runId;
    const engine = getAudioEngine();
    engine.setVoice(voice.objectUrl);
    engine.duckForVoice();
    engine.playVoice();
  }, [state, phase, runId, voice]);

  // Pause audio when the tab is hidden; ShowDirector pauses the timeline itself.
  useEffect(() => {
    if (state !== 'playing') return;
    const onVisibility = () => {
      const engine = getAudioEngine();
      if (document.hidden) engine.pauseForHide();
      else engine.resumeForShow();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [state]);

  const showStage = state !== 'fallback';

  return (
    <main
      className="app"
      data-state={state}
      data-phase={phase}
      data-tier={tier}
      data-reduced={reducedMotion}
      data-complete={complete}
    >
      {showStage ? (
        <div className="stage" aria-hidden="true">
          <div className="stage__sky" />
          <div className="stage__glow" />
          <StageErrorBoundary onError={handleFailure}>
            <Stage
              runtime={runtime}
              layout={layout}
              layoutKey={layoutKey}
              runId={runId}
              skipSeq={skipSeq}
              playing={state === 'playing'}
              onPhase={handlePhase}
              onComplete={handleComplete}
              onReady={handleReady}
              onContextLost={handleFailure}
            />
          </StageErrorBoundary>
          <div className="stage__vignette" />
        </div>
      ) : null}

      {state === 'loading' ? <LoadingScreen /> : null}
      {state === 'tap' ? <TapScreen onStart={handleStart} /> : null}
      {state === 'fallback' ? (
        <FallbackGreeting voiceUrl={voice.objectUrl} muted={muted} onMutedChange={setMuted} />
      ) : null}

      {state === 'playing' ? (
        <>
          <Letterbox phase={phase} />
          <MemeVideoClips phase={phase} hidden={qrOpen && phase === 'final'} reducedMotion={reducedMotion} />
          <div className="show-focus" ref={showRef} tabIndex={-1} aria-label="Christmas show" />
          <GreetingOverlay
            phase={phase}
            reducedMotion={reducedMotion}
            replayVisible={phase === 'final'}
            onReplay={handleReplay}
            onOpenQr={handleOpenQr}
            qrButtonRef={qrTriggerRef}
          />
          <GcashQrPopup
            open={qrOpen && phase === 'final'}
            animateGift={qrAnimateGift}
            onClose={handleCloseQr}
          />
        </>
      ) : null}

      {state === 'tap' || state === 'playing' ? (
        <Controls
          muted={muted}
          onToggle={toggleMute}
          showSkip={state === 'playing' && phase !== 'final'}
          onSkip={handleSkip}
        />
      ) : null}

      {state === 'playing' && phase !== 'final' && !reducedMotion ? (
        <div
          key={runId}
          className="show-progress"
          aria-hidden="true"
          style={{ ['--show-dur' as string]: `${MARKS.final}s` }}
        />
      ) : null}

      <p className="sr-only" role="status" aria-live="polite">
        {statusLine(phase, state)}
      </p>
    </main>
  );
}
