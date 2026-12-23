# Merry Christmas 2027 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a cinematic, phone-first 3D Christmas greeting with six original dwarf characters, GSAP choreography, licensed audio, and a public GitHub + Vercel deployment.

**Architecture:** One React app owns a small show state machine and DOM overlays. A single R3F `<Canvas>` renders original procedural 3D (tree, dwarfs, gifts, snow, star). A paused GSAP master timeline inside the Canvas orchestrates camera, lights, character beats, star bloom, and phase callbacks; ambient loops run in `useFrame`. Audio runs through a small Web Audio gain graph over two media elements. Pure helpers are unit-tested; the full flow is checked in Playwright.

**Tech Stack:** React + TypeScript + Vite; three, @react-three/fiber, @react-three/drei, @react-three/postprocessing, postprocessing, gsap; @fontsource Cormorant Garamond + Manrope; Vitest for pure logic; Playwright (temporary/global dev tool) for browser checks.

**Spec:** `docs/superpowers/specs/2026-12-24-merry-christmas-2027-design.md`

## Global Constraints

- Project root: `/home/leychar/Projects/Sideline/merry-christmas-2027`; GitHub repo `leytofu/merry-christmas-2027`; Vercel target `merry-christmas-2027-leychar.vercel.app`.
- Greeting copy is exact: `Merry Christmas`, `Namamasko po!`, `I've come for my Christmas gift, please!`, `Tap to begin`, `Replay`.
- Original 3D only; fonts OFL; music only if license for composition and recording is verified. Fallback: "Deck the Halls A" Kevin MacLeod (incompetech.com), CC BY 4.0, labeled stand-in, not "Pasko Na Naman".
- `public/namamasko.mp3` is optional and gitignored; site works without it.
- No TypeScript errors; production build passes; no horizontal scroll at 320px; controls ≥44px; reduced-motion mode is calm and static-first; no streaming-site audio rips.

## Review Focus

- Safari/iOS audio: volume writes are ignored there; fades/duck/mute must use the Web Audio gain graph and still work with a gesture-unlocked context. Tested with WebKit where available.
- Missing voice file in dev and prod: Vite's HTML fallback returns 200; detection must sniff payload, not status. Tested via unit tests + browser run.
- Short/narrow or landscape screens: text must not cover dwarfs/gifts and Replay/credits must stay reachable. Tested at 320px and 844×390 with overflow assertions.
- WebGL failure or context loss: the page must still show the greeting and meaning. Tested by blocking WebGL in Playwright.
- Interrupted show (tab hidden, resize/orientation, Replay spam): no overlapping timelines, stuck audio, or blank frames. Covered by visibility handler, idempotent controls, layout rebuild and a replay browser test.

---

### Task 1: Scaffold, tokens, test runner, git

**Files:** `package.json`, `index.html`, `vite.config.ts`, `tsconfig*.json`, `src/main.tsx`, `src/styles/tokens.css`, `src/styles/app.css`, `.gitignore`, `vitest.config.ts`.
- Create Vite React-TS app in the existing doc folder; install runtime deps and `vitest`; import @fontsource fonts.
- Define semantic tokens: midnight, navy, gold, emerald, ivory, soft red, focus ring, serif/sans families, spacing, radius, z-layers.
- `.gitignore` includes `public/namamasko.mp3` (with README note on override), `dist`, `.vercel`.
- **Verify:** `npm run build` passes; `npx vitest run` runs (no tests yet ok).

### Task 2: Pure helpers + tests

**Files:** `src/lib/showTypes.ts`, `src/lib/tier.ts`, `src/lib/audioProbe.ts`, `src/lib/greeting.ts`, `src/lib/camera.ts`, `src/lib/*.test.ts`.
- Types: `ShowPhase`, `Tier`, `LayoutInfo`, `ShowState`, `AudioAssetState`, `MusicCredit`.
- `classifyTier(input)`: low on saveData, deviceMemory ≤2, cores ≤4, WebGL1-only; high on desktop-class signals (width ≥1024, fine pointer, cores ≥8, memory ≥8 or unknown, WebGL2); else mid. Debug override wins. Missing memory is unknown, not low.
- `sniffAudioPayload(contentType, firstBytes)`: returns false for HTML/JSON/empty, true for audio/*, MP3 ID3/frame sync, or valid OGG/WAV magic even if generic `application/octet-stream` (incompetech serves that).
- `splitGreeting(text)`: preserves spaces and returns letter tokens with a full accessible phrase; handles repeated spaces/punctuation.
- `buildCameraKeyframes(layout, reducedMotion)`: pure keyframe generator for intro, workshop, reveal, star, greeting, final; portrait final frames diorama in top ~60%, landscape/desktop in lower-third text composition; phone landscape compact. `getLayout(width, height)` classifies portrait/landscape/compact landscape.
- **Tests (Vitest):** tier matrix; audio sniff cases; greeting tokens; camera keyframe coordinate ranges/finite values and portrait final target above center; final keyframe includes all six dwarf positions in view (assert via bounding projection helper if practical).
- **Verify:** `npx vitest run` passes all helper tests.

### Task 3: Audio + music assets

**Files:** `src/lib/musicConfig.ts`, `src/lib/audioEngine.ts`, `public/christmas-instrumental.mp3`, `CREDITS.md`.
- Verify fallback track license and download official MP3 via Incompetech; save as `public/christmas-instrumental.mp3`; record source, composer, license URL, credit line, and that it is a stand-in, not "Pasko Na Naman". Finish a final check for a cleared "Pasko Na Naman" recording; if none, use fallback. Never rip streaming audio.
- `AudioEngine`: lazily creates AudioContext on tap, routes music + voice `<audio>` through `MediaElementAudioSourceNode` → music gain / voice gain → master gain → destination; falls back to `element.volume` if Web Audio fails. Methods: `startMusic()`, `toggleMute()`, `setMuted()`, `playVoice()`, `duckForVoice()`, `restoreMusic()`, `stopVoice()`, `reset()`; rAF gain tweens, not extra deps.
- `probeVoiceClip()` fetches base-aware `namamasko.mp3`, validates status + sniff + creates object URL; returns `{available, url?, reason?}`; cleanup revokes URL.
- **Verify:** unit tests for sniff + pure fade curve; `ls -l public/christmas-instrumental.mp3`; `ffprobe`/file header confirms MP3 duration ~4min; credits file present.

### Task 4: App state, overlays, controls, styles

**Files:** `src/App.tsx`, `src/components/LoadingScreen.tsx`, `TapScreen.tsx`, `GreetingOverlay.tsx`, `Controls.tsx`, `SiteFooter.tsx`, `FallbackGreeting.tsx`, `src/hooks/useReducedMotion.ts`, `useDeviceTier.ts`, `useDocumentVisibility.ts`.
- Flow: loading → tap → playing phases (intro, workshop, reveal, star, greeting, namamasko, meaning, final) → Replay; fallback state on WebGL fail.
- Loading waits for fonts + first frame/ready callback, min visual beat, never blocks on audio; Tap focuses main show after click.
- GreetingOverlay renders exact text; letter spans with aria-hidden + sr-only full phrase; responsive two-line lockup on portrait, single line desktop; phase-driven letter CSS (stagger via `--i`); meaning and Replay in final panel; reduced-motion skips stagger/transform.
- Controls: mute button 44px + aria-pressed/label; top-right, safe areas. Footer shows compact music credit, license, and "stand-in — not 'Pasko Na Naman'" when applicable; credits remain legible.
- **Verify:** `npx tsc -b` passes; temporary DOM test in browser after Task 7 (no separate browser session yet).

### Task 5: R3F Stage, backdrop, atmosphere, tiered postprocessing

**Files:** `src/components/Stage.tsx`, `src/three/Lights.tsx`, `src/three/Backdrop.tsx`, `src/three/Snowfall.tsx`, `src/three/GoldDust.tsx`, `src/three/PostFX.tsx`, `src/lib/useShowFrame.ts` or runtime context.
- Canvas config: tiered dpr/antialias/shadows, ACES tone mapping, manual camera look-at, `frameloop` demand when reduced motion. WebGL detection in App/Stage error boundary → fallback.
- Backdrop: midnight sky gradient/fog, distant pine silhouettes, snow ground with soft mounds; warm lantern glow at base. Key + rim directional lights; ambient low.
- Snow/dust Points with preallocated buffers and seeded positions, tier counts; reduced motion freezes/minimizes. On low tier skip EffectComposer and use CSS radial glows; mid Bloom+Vignette; high Bloom+DOF+Vignette+subtle Noise; composer off for reduced motion/low.
- **Verify:** headless load with WebGL in Playwright shows canvas and no console errors (early smoke after Task 7).

### Task 6: Tree, ornaments, lights, star, gifts, props

**Files:** `src/three/ChristmasTree.tsx`, `Star.tsx`, `Ornament.tsx`/instanced groups, `FairyLights.tsx`, `GiftPile.tsx`, `Ladder.tsx`, `WorkshopProps.tsx`, `src/lib/christmasData.ts`, `src/lib/random.ts`.
- Seeded generator for ~64 ornaments/lights (tiered counts) placed on a spiral/height distribution; emissive triggers from `treeReveal` runtime; ornaments switch on with height; warm bulb colors; low tier fewer counts.
- Tree: trunk + layered boughs/fronds for a detailed silhouette, emerald matte/satin material, snow tips; star topper with faceted center + petal/rays; `starBloom` runtime 0→1 opens petals, adds HDR gold light and exposes burst progress.
- Gifts: wrapped boxes with ribbons/bows; three carryable hero gifts + static pile; props: ladder, wooden crate, lantern, light coil/reel, ribbons. Fake contact shadows on low tier; real shadows on mid/high.
- **Verify:** compile + browser visual check later; geometry counts within budget (log triangles once in dev).

### Task 7: Dwarfs, ambient loops, GSAP director, full flow

**Files:** `src/three/Dwarf.tsx`, `src/three/dwarfs/*.tsx` (or one focused `DwarfCast.tsx`), `src/three/ShowDirector.tsx`, `src/lib/story.ts`, `src/lib/camera.ts` refinements, `src/components/GreetingOverlay.tsx` integration.
- Build shared sculpted `Dwarf` primitives: pointed hat + fur brim + pom, layered beard, nose, brows, eyes, coat, belt/buckle, scarf, mittens, boots, distinct color/beard/prop variants; smooth materials/rim light. Register joints for loops.
- Six characters + props: gift dwarfs 1–3 enter with presents, place them (transfer to pile/under tree), wave; ladder dwarf hangs/adjusts ornament; lights dwarf untangles and fixes coil, triggering flicker; steady dwarf holds ladder, looks up/nods; all six have finale wave. Ambient loops use different periods/phases.
- `ShowDirector` builds one paused GSAP master timeline inside Canvas: fade/intro push → workshop light + dwarf beats → spiral reveal (camera orbit upward, lights/ornaments switch on by height) → star bloom/burst → greeting phase → Namamasko + voice trigger/duck/restore → meaning → pullback + all-wave finale. Runtime refs consumed in `useFrame` for lighting/star/dwarf loops; phase callbacks update React. Replay restarts timeline, resets runtime and voice, keeps music looping. Reduced-motion builds static final shot + short greeting timeline. Visibility pauses/resumes timeline and audio; resize rebuilds keyframes and seeks current time.
- **Verify:** browser end-to-end run at desktop + mobile; phase class sequence observed; final state shows `Replay`; console clean; mute toggles `aria-pressed`; replay returns to intro and reaches final again.

### Task 8: Polish, motion/perf/accessibility QA, docs

**Files:** `README.md`, `CREDITS.md`, `src/styles/app.css`, `docs` notes, possibly tuned 3D files.
- Playwright checks at 320×568, 390×844, 844×390, 768×1024, 1440×900 + WebKit if available: screenshots of tap/workshop/reveal/star/greeting/final; assert no horizontal scroll, text/dwarfs/gifts visible (element boxes), Replay/Mute 44px, no console errors, audio probe absent/present via temporary clip; reduced-motion static; low-tier override; WebGL-off fallback. Measure reveal rAF medians at forced low (4× CPU throttle) and mid (2×).
- Tune framing/lighting/character look from screenshots; ensure no text overlap at small screens.
- README: run/build, add voice clip (gitignore + deploy note), swap music/credits, tier override, deploy. CREDITS complete.
- **Verify:** `npx vitest run`, `npm run build`, Playwright pass; record measured FPS + gaps.

### Task 9: Git, GitHub, Vercel, Obsidian note

- `git init`, first commit, `gh repo create leytofu/merry-christmas-2027 --public --source=. --remote=origin --push`.
- Vercel auth via user login or token; `npx vercel --prod --yes --name merry-christmas-2027-leychar` (or link config); confirm live URL returns 200 and final page loads. If login unavailable, leave exact deploy command and report blocker; do not claim deployment.
- Update Obsidian `01-Projects/Merry-Christmas-2027/00-Overview.md` with URLs, stack, decisions, validation. Report GitHub + live links, fallback-music decision, unfixed gaps.
