import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import type { PerspectiveCamera } from 'three';
import { buildCameraKeyframes, spiralCamera, type CameraKey } from '../lib/camera';
import { CATS, MARKS, type CatDanceStyle, type CatId } from '../lib/story';
import type { LayoutInfo } from '../lib/showTypes';
import { useRuntime } from './runtime';

interface DirectorProps {
  layout: LayoutInfo;
  layoutKey: string;
  runId: number;
  skipSeq: number;
  playing: boolean;
  onPhase: (phase: 'intro' | 'workshop' | 'reveal' | 'star' | 'greeting' | 'namamasko' | 'meaning' | 'final') => void;
  onComplete: () => void;
  onReady: () => void;
}

/** Symmetrical pop-in waves: center cat first, then inner sides, then outer sides. */
const POP_WAVES: readonly (readonly CatId[])[] = [
  ['gingerCenter'],
  ['calicoFold', 'siameseSanta'],
  ['paperSanta', 'cardboardElf'],
];

function camFromKey(key: CameraKey) {
  return {
    px: key.position[0],
    py: key.position[1],
    pz: key.position[2],
    tx: key.target[0],
    ty: key.target[1],
    tz: key.target[2],
    fov: key.fov,
  };
}

/**
 * Deterministic idle state (loading / tap screen):
 * Pure dramatic Christmas tree first — all 5 cats stay hidden until the star opens!
 */
function applyIdle(runtime: ReturnType<typeof useRuntime>, layout: LayoutInfo) {
  const keys = buildCameraKeyframes(layout);
  const intro = camFromKey(keys[0]);
  runtime.workshop = 0.2;
  runtime.lantern = 0.25;
  runtime.lightsFix = 0.1;
  runtime.tree = 0.08;
  runtime.spiralProgress = 0;
  runtime.star = 0;
  runtime.burst = 0;
  runtime.finale = 0;
  runtime.danceStyle = 'idle';
  runtime.danceEnergy = 0;
  runtime.useSpiral = false;
  Object.assign(runtime.camera, intro);

  for (const spec of CATS) {
    const refs = runtime.cats[spec.id];
    if (!refs) continue;
    refs.root.visible = false;
    refs.root.position.set(spec.home.x, -0.55, spec.home.z);
    refs.root.rotation.set(0, spec.home.rotY, 0);
    refs.root.scale.setScalar(0.001);
  }
}

/** Freeze on the fully lit final tableau for prefers-reduced-motion. */
function applyStaticFinale(runtime: ReturnType<typeof useRuntime>, layout: LayoutInfo) {
  const keys = buildCameraKeyframes(layout);
  const finalKey = keys.find((k) => k.id === 'final')!;
  runtime.workshop = 1;
  runtime.lantern = 1;
  runtime.lightsFix = 1;
  runtime.tree = 1;
  runtime.spiralProgress = 1;
  runtime.star = 1;
  runtime.burst = 0.45;
  runtime.finale = 1;
  runtime.danceStyle = 'cheer';
  runtime.danceEnergy = 1;
  runtime.useSpiral = false;
  Object.assign(runtime.camera, camFromKey(finalKey));

  for (const spec of CATS) {
    const refs = runtime.cats[spec.id];
    if (!refs) continue;
    refs.root.visible = true;
    refs.root.position.set(spec.home.x, spec.home.y ?? 0, spec.home.z);
    refs.root.rotation.set(0, spec.home.rotY, 0);
    refs.root.scale.setScalar(spec.scale);
  }
}

export function ShowDirector({ layout, layoutKey, runId, skipSeq, playing, onPhase, onComplete, onReady }: DirectorProps) {
  const runtime = useRuntime();
  const invalidate = useThree((state) => state.invalidate);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const completeRef = useRef(false);
  const readyFired = useRef(false);
  const lastTimeRef = useRef(0);
  const lastRunIdRef = useRef<number | null>(null);
  const lastSkipRef = useRef(skipSeq);
  const layoutRef = useRef(layout);
  layoutRef.current = layout;
  const reducedMotion = runtime.reducedMotion;

  // Jump cleanly to the finale (all 5 cats dancing, tree lit, star open, GCash QR ready) when user taps Skip.
  useEffect(() => {
    if (skipSeq === lastSkipRef.current) return;
    lastSkipRef.current = skipSeq;
    const tl = tlRef.current;
    if (!tl || !playing) return;
    if (reducedMotion) {
      tl.seek(2.2, false);
    } else {
      tl.seek(MARKS.final + 0.05, false);
    }
    invalidate();
  }, [skipSeq, playing, reducedMotion, invalidate]);

  // One GSAP timeline per run; rebuild only when run, layout, or motion preference changes.
  useEffect(() => {
    const isNewRun = lastRunIdRef.current !== runId;
    const resumeAt = isNewRun ? 0 : lastTimeRef.current;
    lastRunIdRef.current = runId;
    completeRef.current = false;

    applyIdle(runtime, layoutRef.current);
    if (!playing) {
      lastTimeRef.current = 0;
      invalidate();
      return;
    }

    const emitPhase: DirectorProps['onPhase'] = (phase) => {
      onPhase(phase);
      invalidate();
    };
    const setDance = (style: CatDanceStyle) => {
      runtime.danceStyle = style;
      invalidate();
    };
    const finish = () => {
      completeRef.current = true;
      onComplete();
      invalidate();
    };

    let tl: gsap.core.Timeline;

    if (reducedMotion) {
      applyStaticFinale(runtime, layoutRef.current);
      tl = gsap.timeline({ paused: true });
      tl.call(() => emitPhase('greeting'), [], 0.02);
      tl.call(() => emitPhase('namamasko'), [], 0.9);
      tl.call(() => emitPhase('final'), [], 2.1);
      tl.call(finish, [], 2.5);
      tlRef.current = tl;
      invalidate();
      if (!document.hidden) tl.play(0);
      return () => {
        lastTimeRef.current = tl.time();
        tl.kill();
        if (tlRef.current === tl) tlRef.current = null;
      };
    }

    const keys = buildCameraKeyframes(layoutRef.current);
    const key = (id: CameraKey['id']) => keys.find((k) => k.id === id)!;
    const cam = runtime.camera;
    const intro = key('intro');
    const spiralStart = key('spiralStart');
    const spiralEnd = key('spiralEnd');
    const starKey = key('star');
    const finalKey = key('final');

    tl = gsap.timeline({ paused: true, defaults: { overwrite: false } });

    // ---------- 0.0s–2.2s Quiet Christmas Tree Intro (NO cats yet, NO music yet!) ----------
    tl.call(() => emitPhase('intro'), [], 0);
    tl.call(() => setDance('idle'), [], 0);
    tl.set(cam, camFromKey(intro), 0);
    tl.set(
      runtime,
      {
        workshop: 0.2,
        lantern: 0.25,
        lightsFix: 0.1,
        tree: 0.08,
        spiralProgress: 0,
        star: 0,
        burst: 0,
        finale: 0,
        danceEnergy: 0,
        useSpiral: false,
      },
      0,
    );

    // Keep all 5 cats tucked out of sight until the star opens!
    for (const spec of CATS) {
      const refs = runtime.cats[spec.id];
      if (!refs) continue;
      tl.set(refs.root, { visible: false }, 0);
      tl.set(refs.root.position, { x: spec.home.x, y: -0.55, z: spec.home.z }, 0);
      tl.set(refs.root.rotation, { y: spec.home.rotY }, 0);
      tl.set(refs.root.scale, { x: 0.001, y: 0.001, z: 0.001 }, 0);
    }

    tl.to(runtime, { workshop: 1, lantern: 1, duration: 1.6, ease: 'power2.out' }, 0.15);
    tl.to(runtime, { lightsFix: 1, duration: 1.8, ease: 'sine.inOut' }, 0.3);
    tl.call(() => emitPhase('workshop'), [], MARKS.workshop);
    tl.to(cam, { ...camFromKey(spiralStart), duration: MARKS.reveal, ease: 'power2.inOut' }, 0);

    // ---------- 2.2s–8.2s Tree Spiral Reveal: lights cascade up to the crown ----------
    tl.set(cam, camFromKey(spiralStart), MARKS.reveal);
    tl.set(runtime, { useSpiral: true, spiralProgress: 0 }, MARKS.reveal);
    tl.call(() => emitPhase('reveal'), [], MARKS.reveal);
    tl.fromTo(
      runtime,
      { spiralProgress: 0 },
      { spiralProgress: 1, duration: MARKS.star - MARKS.reveal, ease: 'none' },
      MARKS.reveal,
    );
    tl.fromTo(runtime, { tree: 0.08 }, { tree: 1, duration: MARKS.star - MARKS.reveal, ease: 'none' }, MARKS.reveal);

    // ---------- 8.2s STAR OPENS -> MUSIC STARTS + ALL 5 CATS POP UP! ----------
    tl.set(cam, camFromKey(spiralEnd), MARKS.star);
    tl.set(runtime, { useSpiral: false }, MARKS.star);
    tl.call(() => emitPhase('star'), [], MARKS.star);
    tl.fromTo(runtime, { star: 0 }, { star: 1, duration: 1.75, ease: 'power2.out' }, MARKS.star);
    tl.fromTo(runtime, { burst: 0 }, { burst: 1, duration: 2.9, ease: 'power1.out' }, MARKS.star + 0.1);

    // Quick star hero beat, then sweep cleanly back to full stage framing as the 5 cats pop up!
    tl.to(cam, { ...camFromKey(starKey), duration: 0.7, ease: 'power2.out' }, MARKS.star);
    tl.to(cam, { ...camFromKey(finalKey), duration: 1.65, ease: 'power2.inOut' }, MARKS.star + 0.72);

    // Smooth symmetrical pop-up: middle cat first, then inner sides, then outer sides!
    const popAt = MARKS.star + 0.48;
    tl.call(() => setDance('chipi'), [], popAt);
    tl.to(runtime, { danceEnergy: 1, duration: 0.9, ease: 'power2.out' }, popAt);

    POP_WAVES.forEach((wave, waveIdx) => {
      const tPop = popAt + waveIdx * 0.36;
      for (const id of wave) {
        const spec = CATS.find((c) => c.id === id);
        const refs = runtime.cats[id];
        if (!spec || !refs) continue;
        tl.set(refs.root, { visible: true }, tPop);
        tl.fromTo(
          refs.root.position,
          { y: -0.38 },
          { y: spec.home.y ?? 0, duration: 0.78, ease: 'power3.out' },
          tPop,
        );
        tl.fromTo(
          refs.root.scale,
          { x: 0.001, y: 0.001, z: 0.001 },
          { x: spec.scale, y: spec.scale, z: spec.scale, duration: 0.78, ease: 'back.out(1.45)' },
          tPop,
        );
      }
    });

    // ---------- Dance Party Progression synced to the 35.15s Pasko Na Naman track ----------
    // 16.5s (music ~0:08.3): Reference one-paw high wave + sassy hip lean
    tl.call(() => setDance('happy'), [], 16.5);
    // 24.5s (music ~0:16.3): Viral OIIA / Maxwell 360° spinning cat breakdown!
    tl.call(() => setDance('oiia'), [], 24.5);

    // ---------- 29.0s Greeting: "Merry Christmas" + Iconic BOTH PAWS UP Toe-Bean Bounce ----------
    tl.call(() => emitPhase('greeting'), [], MARKS.greeting);
    tl.call(() => setDance('groove'), [], MARKS.greeting);
    tl.to(runtime, { finale: 0.45, duration: 2.6, ease: 'sine.out' }, MARKS.greeting);

    // ---------- 34.2s Namamasko po! (music ~0:26.0 final held note): Double-Paw Cheer ----------
    tl.call(() => emitPhase('namamasko'), [], MARKS.namamasko);
    tl.call(() => setDance('cheer'), [], MARKS.namamasko);
    tl.to(runtime, { finale: 0.85, duration: 1.2, ease: 'sine.out' }, MARKS.namamasko);

    // ---------- 37.6s Final (music ~0:29.4): GCash QR pops up while 5 cats keep cheering! ----------
    tl.call(() => emitPhase('final'), [], MARKS.final);
    tl.to(runtime, { finale: 1, duration: 1.0, ease: 'sine.out' }, MARKS.final);

    tl.call(finish, [], MARKS.end);
    tlRef.current = tl;
    lastTimeRef.current = 0;
    if (resumeAt > 0) tl.seek(Math.min(resumeAt, MARKS.end), false);
    invalidate();
    if (!document.hidden) tl.play();

    return () => {
      lastTimeRef.current = tl.time();
      tl.kill();
      if (tlRef.current === tl) tlRef.current = null;
    };
  }, [playing, runId, layoutKey, reducedMotion, runtime, onPhase, onComplete, invalidate]);

  // Pause when the tab is hidden; resume cleanly where we left off.
  useEffect(() => {
    const onVisibility = () => {
      const tl = tlRef.current;
      if (!tl) return;
      if (document.hidden) tl.pause();
      else if (!completeRef.current) {
        tl.play();
        invalidate();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [invalidate]);

  useFrame((state, delta) => {
    if (!readyFired.current) {
      readyFired.current = true;
      onReady();
    }
    if (!runtime.reducedMotion) runtime.elapsed += Math.min(delta, 0.05);
    else runtime.elapsed = 0;

    const camera = state.camera as PerspectiveCamera;
    if (runtime.useSpiral) {
      const spot = spiralCamera(layoutRef.current, runtime.spiralProgress);
      camera.position.set(spot.position[0], spot.position[1], spot.position[2]);
      camera.lookAt(spot.target[0], spot.target[1], spot.target[2]);
    } else {
      const c = runtime.camera;
      camera.position.set(c.px, c.py, c.pz);
      camera.lookAt(c.tx, c.ty, c.tz);
    }
    const c = runtime.camera;
    if (Math.abs(camera.fov - c.fov) > 0.001) {
      camera.fov = c.fov;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
