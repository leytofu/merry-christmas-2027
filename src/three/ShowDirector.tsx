import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import type { PerspectiveCamera } from 'three';
import { buildCameraKeyframes, spiralCamera, type CameraKey } from '../lib/camera';
import { DWARFS, DWARF_BY_ID, MARKS, type DwarfId, type DwarfSpec } from '../lib/story';
import type { LayoutInfo } from '../lib/showTypes';
import { useRuntime, type DwarfRefs } from './runtime';

interface DirectorProps {
  layout: LayoutInfo;
  layoutKey: string;
  runId: number;
  playing: boolean;
  onPhase: (phase: 'intro' | 'workshop' | 'reveal' | 'star' | 'greeting' | 'namamasko' | 'meaning' | 'final') => void;
  onComplete: () => void;
  onReady: () => void;
}

const FINALE_SPOTS: Partial<Record<DwarfId, { x: number; y: number; z: number; rotY: number }>> = {
  crewLadder: { x: 2.28, y: 0, z: 1.0, rotY: -0.38 },
};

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

function waveWiggle(tl: gsap.core.Timeline, arm: DwarfRefs['armR'], at: number, cycles: number) {
  tl.to(
    arm.rotation,
    { z: 2.66, duration: 0.21, ease: 'sine.inOut', yoyo: true, repeat: Math.max(1, cycles * 2 - 1) },
    at,
  );
}

function finaleWave(tl: gsap.core.Timeline, arm: DwarfRefs['armR'], at: number, duration: number) {
  tl.to(arm.rotation, { x: 0.12, z: 2.42, duration: 0.48, ease: 'back.out(1.7)' }, at);
  const cycles = Math.max(1, Math.floor((duration - 0.55) / 0.43));
  tl.to(arm.rotation, { z: 2.7, duration: 0.21, ease: 'sine.inOut', yoyo: true, repeat: cycles * 2 - 1 }, at + 0.5);
}

/** Reset every animated property to a deterministic idle pose (loading / tap screen). */
function applyIdle(runtime: ReturnType<typeof useRuntime>, layout: LayoutInfo) {
  const keys = buildCameraKeyframes(layout);
  const intro = camFromKey(keys[0]);
  runtime.workshop = 0;
  runtime.lantern = 0;
  runtime.lightsFix = 0;
  runtime.tree = 0;
  runtime.star = 0;
  runtime.burst = 0;
  runtime.finale = 0;
  runtime.useSpiral = false;
  Object.assign(runtime.camera, intro);
  for (const spec of DWARFS) {
    const refs = runtime.dwarfs[spec.id];
    if (!refs) continue;
    const spot = spec.entry ?? spec.home;
    refs.root.position.set(spot.x, spot.y ?? 0, spot.z);
    refs.root.rotation.set(0, spot.rotY, 0);
    refs.bob.rotation.set(0, 0, 0);
    refs.head.rotation.set(0, 0, 0);
    if (spec.entry) {
      refs.armL.rotation.set(-0.95, 0, -0.24);
      refs.armR.rotation.set(-0.95, 0, 0.24);
    } else if (spec.id === 'crewLights') {
      refs.armL.rotation.set(-0.8, 0, -0.3);
      refs.armR.rotation.set(-0.7, 0, 0.3);
    } else if (spec.id === 'crewSteady') {
      refs.armL.rotation.set(-1.05, 0, 0.12);
      refs.armR.rotation.set(-1.05, 0, -0.12);
    } else {
      refs.armL.rotation.set(0, 0, -0.24);
      refs.armR.rotation.set(0, 0, 0.24);
    }
    if (refs.carried) refs.carried.visible = true;
    const placed = runtime.placedGifts[spec.id];
    if (placed) {
      placed.visible = false;
      placed.scale.setScalar(0.001);
    }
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
  runtime.star = 1;
  runtime.burst = 0.45;
  runtime.finale = 1;
  runtime.useSpiral = false;
  Object.assign(runtime.camera, camFromKey(finalKey));

  for (const spec of DWARFS) {
    const refs = runtime.dwarfs[spec.id];
    if (!refs) continue;
    const spot = FINALE_SPOTS[spec.id] ?? spec.home;
    refs.root.position.set(spot.x, spot.y ?? 0, spot.z);
    refs.root.rotation.set(0, spot.rotY, 0);
    refs.bob.rotation.set(0, 0, 0);
    refs.bob.position.set(0, 0, 0);
    refs.head.rotation.set(0, 0, 0);
    refs.hat.rotation.set(0, 0, 0);
    refs.armR.rotation.set(0.12, 0, 2.4);
    refs.armL.rotation.set(-0.06, 0, -0.24);
    if (refs.carried) refs.carried.visible = false;
    const placed = runtime.placedGifts[spec.id];
    if (placed) {
      placed.visible = true;
      placed.scale.setScalar(1);
    }
  }
}

export function ShowDirector({ layout, layoutKey, runId, playing, onPhase, onComplete, onReady }: DirectorProps) {
  const runtime = useRuntime();
  const invalidate = useThree((state) => state.invalidate);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const completeRef = useRef(false);
  const readyFired = useRef(false);
  const lastTimeRef = useRef(0);
  const lastRunIdRef = useRef<number | null>(null);
  const layoutRef = useRef(layout);
  layoutRef.current = layout;
  const reducedMotion = runtime.reducedMotion;

  // Keep one timeline per run; rebuild only when the run, layout or motion mode changes.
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
      tl.call(() => emitPhase('namamasko'), [], 0.8);
      tl.call(() => emitPhase('meaning'), [], 1.9);
      tl.call(() => emitPhase('final'), [], 3.1);
      tl.call(finish, [], 3.5);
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
    const workshopKey = key('workshop');
    const spiralStart = key('spiralStart');
    const spiralEnd = key('spiralEnd');
    const starKey = key('star');
    const finalKey = key('final');

    tl = gsap.timeline({ paused: true, defaults: { overwrite: false } });

    tl.call(() => emitPhase('intro'), [], 0);
    tl.set(cam, camFromKey(intro), 0);
    tl.set(runtime, { workshop: 0.05, lantern: 0.04, lightsFix: 0, tree: 0, star: 0, burst: 0, finale: 0, useSpiral: false }, 0);

    // ---------- Intro: slow push toward the dark silhouette ----------
    tl.to(cam, { pz: intro.position[2] * 0.93, py: intro.position[1] + 0.18, duration: MARKS.workshop, ease: 'sine.inOut' }, 0);

    // ---------- Workshop: lantern rises, dwarfs get to work ----------
    tl.call(() => emitPhase('workshop'), [], MARKS.workshop);
    tl.to(cam, { ...camFromKey(workshopKey), duration: 2.8, ease: 'power2.inOut' }, MARKS.workshop);
    tl.to(runtime, { workshop: 1, duration: 1.6, ease: 'power2.out' }, MARKS.workshop);
    tl.to(runtime, { lantern: 1, duration: 1.3, ease: 'power2.out' }, MARKS.workshop + 0.15);
    tl.to(runtime, { lightsFix: 1, duration: 5.2, ease: 'none' }, MARKS.workshop + 0.5);

    // initial poses for every dwarf at t=0 (deterministic on replay)
    for (const spec of DWARFS) {
      const refs = runtime.dwarfs[spec.id];
      if (!refs) continue;
      tl.set(refs.bob.rotation, { x: 0 }, 0);
      if (spec.entry) {
        const entry = spec.entry;
        tl.set(refs.root.position, { x: entry.x, y: entry.y ?? 0, z: entry.z }, 0);
        tl.set(refs.root.rotation, { y: entry.rotY, z: 0 }, 0);
        tl.set(refs.armL.rotation, { x: -0.95, z: -0.24 }, 0);
        tl.set(refs.armR.rotation, { x: -0.95, z: 0.24 }, 0);
        if (refs.carried) tl.set(refs.carried, { visible: true }, 0);
        const placed = runtime.placedGifts[spec.id];
        if (placed) {
          tl.set(placed, { visible: false }, 0);
          tl.set(placed.scale, { x: 0.001, y: 0.001, z: 0.001 }, 0);
        }
      } else {
        const home = spec.home;
        tl.set(refs.root.position, { x: home.x, y: home.y ?? 0, z: home.z }, 0);
        tl.set(refs.root.rotation, { y: home.rotY, z: 0 }, 0);
      }
    }

    // Gift bearers walk in, place their present, and wave.
    const giftTimes: Record<string, number> = { gift1: 5.7, gift2: 6.4, gift3: 6.9 };
    (['gift1', 'gift2', 'gift3'] as DwarfId[]).forEach((id) => {
      const spec: DwarfSpec = DWARF_BY_ID[id];
      const refs = runtime.dwarfs[id];
      if (!refs || !spec.entry || !spec.gift) return;
      const start = giftTimes[id];
      const home = spec.home;
      const entry = spec.entry;
      const placed = runtime.placedGifts[id];

      tl.fromTo(
        refs.root.position,
        { x: entry.x, y: 0, z: entry.z },
        { x: home.x, y: 0, z: home.z, duration: 2.5, ease: 'power1.inOut' },
        start,
      );
      tl.fromTo(refs.root.rotation, { y: entry.rotY }, { y: home.rotY, duration: 2.3, ease: 'sine.inOut' }, start);
      tl.fromTo(refs.root.rotation, { z: 0 }, { z: 0.055, duration: 0.25, ease: 'sine.inOut', yoyo: true, repeat: 9 }, start);
      tl.set(refs.root.rotation, { z: 0 }, start + 2.5);

      const bendAt = start + 2.55;
      tl.to(refs.bob.rotation, { x: 0.4, duration: 0.45, ease: 'power2.inOut' }, bendAt);
      tl.to(refs.armL.rotation, { x: -1.28, z: -0.1, duration: 0.45, ease: 'power2.inOut' }, bendAt);
      tl.to(refs.armR.rotation, { x: -1.28, z: 0.1, duration: 0.45, ease: 'power2.inOut' }, bendAt);

      const placeAt = bendAt + 0.5;
      if (refs.carried) tl.set(refs.carried, { visible: false }, placeAt);
      if (placed) {
        tl.set(placed, { visible: true }, placeAt);
        tl.fromTo(
          placed.scale,
          { x: 0.01, y: 0.01, z: 0.01 },
          { x: 1, y: 1, z: 1, duration: 0.42, ease: 'back.out(2.2)' },
          placeAt,
        );
      }
      tl.to(refs.bob.rotation, { x: 0, duration: 0.5, ease: 'power2.inOut' }, placeAt + 0.08);
      tl.to(refs.armL.rotation, { x: -0.1, z: -0.24, duration: 0.5, ease: 'power2.inOut' }, placeAt + 0.08);
      tl.to(refs.armR.rotation, { x: 0.12, z: 2.36, duration: 0.45, ease: 'back.out(1.7)' }, placeAt + 0.55);
      waveWiggle(tl, refs.armR, placeAt + 0.95, 3);
      tl.to(refs.armR.rotation, { x: 0.1, z: 1.05, duration: 0.5, ease: 'power2.inOut' }, placeAt + 2.35);
    });

    // Ladder dwarf reaches up to hang and adjust an ornament.
    const ladder = runtime.dwarfs.crewLadder;
    if (ladder) {
      tl.to(ladder.armR.rotation, { x: -2.15, z: 0.12, duration: 0.6, ease: 'power2.out' }, 6.1);
      tl.to(ladder.bob.rotation, { x: -0.08, duration: 0.6, ease: 'power2.out' }, 6.1);
      tl.to(ladder.armL.rotation, { x: -1.75, z: 0.16, duration: 0.6, ease: 'power2.out' }, 7.3);
      tl.to(ladder.armR.rotation, { x: -2.35, z: 0.02, duration: 0.35, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 8.2);
      tl.to(ladder.bob.rotation, { x: 0.05, duration: 0.45, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 8.3);
      tl.to(ladder.armR.rotation, { x: -1.1, z: 0.24, duration: 0.6, ease: 'power2.inOut' }, 11.6);
      tl.to(ladder.armL.rotation, { x: -1.0, z: 0.14, duration: 0.6, ease: 'power2.inOut' }, 11.6);
    }
    // Lights dwarf yanks and untangles the coil while lights stutter awake.
    const lights = runtime.dwarfs.crewLights;
    if (lights) {
      tl.set(lights.bob.rotation, { x: 0.24 }, 5.5);
      tl.to(lights.bob.rotation, { x: 0.36, duration: 0.5, yoyo: true, repeat: 9, ease: 'sine.inOut' }, 6.0);
      tl.to(lights.armL.rotation, { x: -1.35, z: 0.02, duration: 0.32, yoyo: true, repeat: 11, ease: 'sine.inOut' }, 6.1);
      tl.to(lights.armR.rotation, { x: -1.2, z: -0.04, duration: 0.38, yoyo: true, repeat: 9, ease: 'sine.inOut' }, 6.35);
      tl.to(lights.bob.rotation, { x: 0.08, duration: 0.6, ease: 'power2.inOut' }, 12.0);
      tl.to(lights.armL.rotation, { x: -0.1, z: -0.24, duration: 0.6, ease: 'power2.inOut' }, 12.0);
      tl.to(lights.armR.rotation, { x: -0.1, z: 0.24, duration: 0.6, ease: 'power2.inOut' }, 12.0);
    }
    // Steady dwarf holds the ladder, glances up and nods.
    const steady = runtime.dwarfs.crewSteady;
    if (steady) {
      tl.to(steady.bob.rotation, { x: 0.1, duration: 0.5, yoyo: true, repeat: 7, ease: 'sine.inOut' }, 6.6);
      tl.to(steady.bob.rotation, { x: -0.1, duration: 0.7, ease: 'sine.inOut' }, 11.2);
      tl.to(steady.bob.rotation, { x: 0.02, duration: 0.6, ease: 'sine.inOut' }, 12.4);
    }

    // ---------- Tree reveal: camera spirals up, tree lights in height order ----------
    tl.set(cam, camFromKey(spiralStart), MARKS.reveal);
    tl.set(runtime, { useSpiral: true }, MARKS.reveal);
    tl.call(() => emitPhase('reveal'), [], MARKS.reveal);
    tl.fromTo(runtime, { tree: 0 }, { tree: 1, duration: MARKS.star - MARKS.reveal, ease: 'none' }, MARKS.reveal);
    if (ladder) {
      tl.to(ladder.armR.rotation, { x: -2.0, z: 0.1, duration: 0.7, ease: 'power2.inOut' }, 14.6);
      tl.to(ladder.armR.rotation, { x: -1.1, z: 0.24, duration: 0.8, ease: 'power2.inOut' }, 16.0);
    }

    // ---------- Star: petals open, burst, camera eases back ----------
    tl.set(cam, camFromKey(spiralEnd), MARKS.star);
    tl.set(runtime, { useSpiral: false }, MARKS.star);
    tl.call(() => emitPhase('star'), [], MARKS.star);
    tl.to(cam, { ...camFromKey(starKey), duration: 2.9, ease: 'power2.inOut' }, MARKS.star);
    tl.fromTo(runtime, { star: 0 }, { star: 1, duration: 2.5, ease: 'power2.out' }, MARKS.star);
    tl.fromTo(runtime, { burst: 0 }, { burst: 1, duration: 3.6, ease: 'power1.out' }, MARKS.star + 0.35);

    // ---------- Greeting: pull back to the final framing while words bloom ----------
    tl.call(() => emitPhase('greeting'), [], MARKS.greeting);
    tl.to(cam, { ...camFromKey(finalKey), duration: 4.8, ease: 'power2.inOut' }, MARKS.greeting);
    tl.to(runtime, { finale: 0.35, duration: 4.5, ease: 'sine.out' }, MARKS.greeting);

    // ---------- Namamasko / meaning ----------
    tl.call(() => emitPhase('namamasko'), [], MARKS.namamasko);
    tl.call(() => emitPhase('meaning'), [], MARKS.meaning);

    // ---------- Finale: ladder dwarf climbs down, all six wave ----------
    tl.call(() => emitPhase('final'), [], MARKS.final);
    tl.to(runtime, { finale: 1, duration: 1.2, ease: 'sine.out' }, MARKS.final);
    const waveStart = MARKS.final + 0.15;
    const waveDuration = MARKS.end - waveStart - 0.1;
    if (ladder) {
      const land = FINALE_SPOTS.crewLadder!;
      tl.to(ladder.root.position, { x: land.x, y: land.y, z: land.z, duration: 1.45, ease: 'power2.inOut' }, MARKS.final);
      tl.to(ladder.root.rotation, { y: land.rotY, duration: 1.2, ease: 'sine.inOut' }, MARKS.final);
      tl.to(ladder.bob.rotation, { x: 0, duration: 0.5, ease: 'sine.inOut' }, MARKS.final);
      tl.to(ladder.armL.rotation, { x: -0.35, z: -0.24, duration: 0.6, ease: 'power2.inOut' }, MARKS.final);
      tl.to(ladder.armR.rotation, { x: -0.6, z: 0.4, duration: 0.5, yoyo: true, repeat: 1, ease: 'sine.inOut' }, MARKS.final);
      finaleWave(tl, ladder.armR, MARKS.final + 1.45, waveDuration - 1.45);
    }
    if (lights) {
      tl.to(lights.bob.rotation, { x: 0.02, duration: 0.5, ease: 'sine.inOut' }, MARKS.final);
      finaleWave(tl, lights.armR, waveStart, waveDuration);
    }
    if (steady) {
      tl.to(steady.armL.rotation, { x: -0.85, z: 0.06, duration: 0.5, ease: 'power2.inOut' }, MARKS.final);
      finaleWave(tl, steady.armR, waveStart + 0.10, waveDuration - 0.1);
    }
    (['gift1', 'gift2', 'gift3'] as DwarfId[]).forEach((id, i) => {
      const refs = runtime.dwarfs[id];
      if (refs) finaleWave(tl, refs.armR, waveStart + i * 0.12, waveDuration - i * 0.12);
    });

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

  // Pause when the tab is hidden; resume exactly where we left off.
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
    if (!runtime.reducedMotion) runtime.elapsed += Math.min(delta, 0.1);
    else runtime.elapsed = 0;

    const camera = state.camera as PerspectiveCamera;
    if (runtime.useSpiral) {
      const spot = spiralCamera(layoutRef.current, runtime.tree);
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
