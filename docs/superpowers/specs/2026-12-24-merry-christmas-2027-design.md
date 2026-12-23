# Merry Christmas 2027 — Cinematic Web Greeting

Date: 2026-12-24
Status: Draft for approval

## Intent

Build a short, film-like 3D Christmas greeting to send to friends and family. It should feel like a tiny animated short: dark and quiet at first, then warm, detailed, and celebratory. The Filipino greeting "Namamasko po!" and its English meaning are the emotional centerpiece, alongside a personal voice clip if the user supplies one.

Success means a visitor on a mid-range phone can tap once, watch a smooth ~50-second scene, hear the greeting, and finish with a clear view of the tree, gifts, six dwarfs, and a replay button. It should also be a clean portfolio piece deployed at a live URL.

## Goals

- Cinematic midnight-blue, gold, emerald, and soft-red Christmas scene built with React, TypeScript, Vite, React Three Fiber, drei, postprocessing, and GSAP.
- Six original 3D dwarfs with smooth, differently timed loops: three gift-bringers and three tree-fixers.
- Full nine-step scene flow, ending with all six dwarfs visible and waving, plus Replay.
- Phone-first composition that keeps dwarfs, gifts, and greeting text legible at 320px width and up.
- Smooth on mid-range phones via device tiering, and a calm, static-first version for reduced-motion users.
- Audio starts only after "Tap to begin"; music fades in and loops; voice clip ducks the music and restores it.
- Licensed or original assets only, with clear credits in `CREDITS.md` and the site footer.
- Public GitHub repo `leytofu/merry-christmas-2027` and a production Vercel deployment.
- No TypeScript errors; production build passes; key layouts and states checked in a real browser.

## Non-goals

- User accounts, sharing cards, leaderboards, or backend services.
- Multiple scenes, routes, languages, or theme switching.
- Downloadable gifts, external APIs, or live content.
- Native app packages or PWA offline support.
- Sourcing or downloading music from YouTube, Spotify, or any streaming service.
- Custom domain purchase or DNS setup beyond the chosen `*.vercel.app` address.

## Anti-goals

- Cartoonish, flat, or plastic-looking characters and a neon, toy-like tree.
- Text that covers dwarfs or gifts on narrow screens.
- Blocking the greeting behind WebGL, audio, or animation failure.
- Claiming "Pasko Na Naman" when the audio is only a stand-in.
- Unclear licensing for any music, font, model, texture, or sound.
- Heavy particle counts, always-on depth of field, or high-DPR rendering on low-tier phones.

## Constraints and Facts From Recon

- Working root `/home/leychar/Projects/Sideline` contains unrelated `Portfolio` and `spotify_with_tify` folders. The new project will live in `/home/leychar/Projects/Sideline/merry-christmas-2027`.
- No Christmas assets or `/public/namamasko.mp3` exist in the workspace. The voice clip is optional at build time; the site must work without it and play it if supplied in `public/`.
- `https://merry-christmas-2027.vercel.app` is already live with a different Christmas card ("Atelier Noël"). It cannot be used. Candidate alternatives below return unclaimed Vercel 404s, but are not reserved until deployment:
  1. `merry-christmas-2027-leychar.vercel.app` — recommended; keeps the requested name with a short suffix.
  2. `merry-christmas-2027-leytofu.vercel.app` — suffix is the GitHub handle.
  3. `namamasko-2027.vercel.app` — shorter and thematic.
- `namamasko.mp3` is not in the workspace today. If supplied later, it will be listed in `.gitignore` by default so the personal recording is deployed from the local working tree but never committed to the public repository; this is reversible if the user explicitly wants it committed.
- Acceptance targets current iOS Safari and Android Chrome as well as desktop Chromium/Firefox/Safari-class browsers. Automated verification uses Chromium and WebKit; no physical phone is assumed available.
- GitHub CLI is authenticated as `leytofu`; the repo name `merry-christmas-2027` is unused there.
- Vercel CLI is not logged in. Deployment requires the user to complete a Vercel login or provide an authenticated environment.
- The built-in web search provider is unavailable (payment error). Music research will use direct web fetches and site searches. No audio is downloaded unless both the composition and the specific recording are clearly cleared for public website use.
- "Pasko Na Naman" is a copyrighted Filipino song, so a usable track needs both song rights and recording rights (or an explicit license covering both). If that cannot be confirmed, the build uses a clearly labeled royalty-free instrumental stand-in instead, per the user's instruction.
- Project rules: use the vault's Awesome Design baseline; read it before UI work. User requirements take priority over defaults.

## Approaches Considered

### A. Prerendered video with DOM text overlays

Fast to render consistently, but it cannot deliver the required live 3D, responsive framing, interactive replay, or dynamic camera/light choreography. Rejected because it fails the brief.

### B. Downloaded character/scene models plus R3F

Could look polished quickly, but six stylistically consistent, correctly animated dwarfs with clear commercial/reuse licenses are hard to source, add asset weight and loading risk, and make the wave/placement choreography harder to control. Rejected unless original procedural models prove insufficient.

### C. Original procedural 3D in React Three Fiber, orchestrated by GSAP (chosen)

Build the tree, dwarfs, gifts, props, star, snow, and light particles from original Three.js geometry and materials. This keeps every asset original, makes the scene fully responsive and replayable, avoids license uncertainty for models, and lets one GSAP master timeline drive camera, lights, characters, and UI phases. Trade-off: more modeling care is needed to avoid a primitive, toy-like look; mitigated through moody lighting, matte materials, depth of field on capable devices, bloom, and restrained detail.

### Music handling

Priority 1: find an instrumental "Pasko Na Naman" whose composition and recording are both licensed for public web use; save as `public/pasko-na-naman.mp3`, attribute in `CREDITS.md` and footer, and point the site at it through config.
Priority 2 (if rights cannot be confirmed): use a royalty-free instrumental Christmas track with a clear license, save under a distinct name such as `public/christmas-instrumental.mp3`, and label it in the footer and credits as a stand-in and **not** "Pasko Na Naman". Report what was found and why the original was not used.

Recon result: initial searches surfaced only streaming uploads of "Pasko Na Naman (Instrumental)" with no license covering web reuse; no cleared recording has been found. A verified fallback candidate is **"Deck the Halls A" by Kevin MacLeod** (incompetech.com): slow piano solo of the traditional public-domain carol, ISRC USUAN1100263, 4:07. Incompetech's official FAQ states its music is offered under Creative Commons Attribution 4.0, and the official MP3 download responds at `https://incompetech.com/music/royalty-free/mp3-royaltyfree/Deck%20the%20Halls%20A.mp3` (9.7 MB). Credit to use if selected: `"Deck the Halls A" Kevin MacLeod (incompetech.com), licensed under Creative Commons: By Attribution 4.0, https://creativecommons.org/licenses/by/4.0/`. Final download still requires a last check of the official track page/FAQ and trimming only if the license/attribution remains intact; no streaming-site rip is involved.

## Design

### Visual language

- Palette: midnight `#050b18` / `#081428`, deep navy sky gradient, warm gold `#f2c56b`, emerald `#0d5a42` to `#0a3d30`, snow ivory `#f6efe2`, soft red `#b33a3a` with a brighter `#d6544a` accent. Text on dark uses warm ivory for strong contrast.
- Typography: self-hosted **Cormorant Garamond** (elegant serif, greeting and title) and **Manrope** (clean sans, labels, footer), both SIL OFL via `@fontsource` packages. No runtime Google Fonts dependency.
- Mood: premium and film-like. Small-scale warm practical lights, cool rim light, restrained saturation, soft vignette, subtle bloom, shallow depth of field on high-tier devices only. Dwarfs are sculpted storybook figures, not flat cartoons.
- Letterbox bars frame the intro and tree rise, then ease away for the greeting and final portrait layout so text stays legible on phones.
- Scene setting: midnight snowfield with soft mounds, layered distant pine silhouettes, gentle fog, warm lantern/crate workshop corner at the tree base, and floating warm dust. A subtle film grain/noise completes the look on tiers that can afford the composer.

### Scene and asset design (all original)

- **Tree**: approximately 5.2 world units tall, built from a tapered trunk and layered drooping boughs with instanced needle/frond geometry for depth, emerald physical material with subtle value variation, snow-dusted tips. A gold spiral garland and a spiral run of warm fairy lights wrap it. Roughly 50–70 ornaments (glass and matte baubles, teardrops, small stars, red/gold/ivory accents) turn on progressively with height, matched by light height ordering.
- **Star**: faceted gold center surrounded by layered petals/rays that start folded like a bud and open into a flower/star shape, then release a burst of golden light and particles.
- **Gifts**: wrapped boxes with ribbon and bows in red, emerald, ivory, and gold; three are carried in and placed around the base; extra setup gifts sit under the tree.
- **Dwarfs (6)**: shared original `Dwarf` component with joints for body, head, beard, hat tip, arms, and legs. Each has a pointed hat with fur brim and pom, layered original beard, rosy nose, winter coat, belt, scarf, mittens, and boots. Variants change coat/hat colors, beard shape, accessories, and props. Construction uses smooth capsules, spheres, lathes, cones, and tori with matte fabric/leather/wool materials and believable proportions.
  - Gift 1: enters stage-left with a crimson present, walks to the base, bends and places it, then waves.
  - Gift 2: enters stage-right with an emerald present, offset timing, same beat.
  - Gift 3: enters from front-left with an ivory/gold present, offset timing, same beat.
  - Tree 1: on the ladder, reaching and hanging an ornament, then adjusting it.
  - Tree 2: at the base with a coil of string lights, untangling, pulling, and plugging/fixing; its effort overlaps the lights turning on.
  - Tree 3: holds the ladder steady, glances up, nods, shifts grip.
  - Ambient loops (breathing, beard sway, shifting weight, looking up) use per-dwarf period and phase offsets (for example 2.3s, 2.7s, 3.1s) so the group never feels synchronized. All six perform a wave in the finale, including the tree crew after climbing down/stepping clear (Tree 1 steps down from the ladder; Tree 3 keeps one hand near it but waves).
- **Snow and particles**: GPU-friendly `Points` systems for snow and floating gold dust, with tiered counts. Star burst is a separate short-lived particle set driven by the star timeline.

### Stage layout and responsive framing

- World origin at ground under the tree. Main camera choreography is defined as a layout-aware set of keyframes rather than fixed pixel positions. A `layout` object exposes breakpoint (`portrait`/`landscape`), aspect, safe-area insets, and a framing offset.
- **Portrait (phones first)**: during intro, workshop, and tree rise, the scene fills the viewport. For the greeting and finale, the camera pulls back and aims lower so the complete diorama (star, tree, gifts, six dwarfs) sits in the upper ~58–62% of the screen; the lower area becomes a midnight text panel with the greetings, meaning, and Replay. Nothing in the text panel overlaps dwarfs or gifts. No horizontal scroll at 320px.
- **Landscape/desktop**: the diorama remains full-frame; the final camera pull-back puts the tree ensemble upper-center, with the greeting block in the lower third on a soft dark scrim. Headline can sit on one line from ~640px; portrait uses a balanced two-line "Merry / Christmas" lockup. Phone landscape (`844×390` and similar) gets a compact split: diorama on the left/center, greeting block on the right or lower-right; if height is too tight for headline + meaning + Replay, the overlay becomes vertically scrollable while the canvas stays fixed. The final overlay also scrolls vertically at 200% text zoom rather than clipping.
- The tap screen and loading screen are centered lockups within safe areas. Controls respect `env(safe-area-inset-*)`.
- At all widths, the 44×44px minimum touch target rule applies to Mute, Tap, and Replay. Text uses `clamp()`/`rem` sizing and wraps rather than clipping. 200% text zoom is checked on the final overlay; if the fixed diorama/text split cannot hold enlarged text, the final overlay becomes scrollable vertically within the page while keeping the Replay button and credits reachable.

### Scene flow and timing

One paused GSAP master timeline starts on "Tap to begin". Target duration is roughly 50–58 seconds (tunable once the voice clip duration is known). Labels mark phase transitions and call back into React state for UI phases.

1. **Loading**: midnight screen, minimal gold thread/progress indicator, "Preparing the tree…". Waits for fonts, first WebGL frame, and audio probe; does not block on missing optional audio. Fails gracefully to a static greeting fallback if WebGL is unavailable.
2. **Opening / Tap**: short serif title ("A Christmas Wish"), "Tap to begin" button, helper line "Sound on · about 50 seconds". This user gesture unlocks and starts audio.
3. **Intro (~5–6s)**: fade from black, letterbox bars slide in, snow falls, camera slowly pushes toward the dark tree silhouette; workshop lights are nearly off. Opening title fades away.
4. **Workshop (~7–8s)**: warm lantern light rises at the base, revealing crates, gifts, ladder, and dwarfs. Gift dwarfs walk in with presents, place them, and wave; tree dwarfs work on ornament, lights, and ladder. Some lights flicker awake around Tree 2's repair.
5. **Tree reveal (~12–14s)**: camera starts low and spirals upward around the tree, passing close to the ladder dwarf. Fairy lights and ornaments switch on by camera height in a wave up the tree. Tree and companions stay framed on portrait.
6. **Star (~3–4s)**: at the top, the star's petals unfold like a flower, bloom intensifies, and a burst of golden light and particles expands outward; camera eases back.
7. **Greeting (~4–5s)**: "Merry Christmas" emerges from the light letter by letter (staggered spans, accessible full-text label), set in large Cormorant Garamond.
8. **Namamasko + voice (~6–8s)**: "Namamasko po!" fades in below. If `namamasko.mp3` is present, music ducks and the voice plays; music rises again on voice end (or timeline fallback). If absent, the greeting still appears and music stays up.
9. **Meaning**: "I've come for my Christmas gift, please!" fades in below in smaller Manrope text.
10. **Finale**: camera pulls back to the complete diorama, all six dwarfs wave, tree lights glow, snow continues; the "Replay" button becomes available and receives a clear focus style if activated by keyboard.

Replay resets camera, lights, star, dwarfs, text phases, and voice, then restarts the master timeline from the intro. Music continues looping without restarting unless muted. Replay is also offered after the finale in reduced-motion mode (replaying greeting/voice).

### Reduced-motion mode

When `prefers-reduced-motion: reduce` is set, tapping skips the camera journey and letter choreography. The scene renders a static, fully lit final diorama: all lights on, star open, all six dwarfs in their finale wave pose/gentle loop disabled, snow frozen or reduced to a few static flakes, no DOF/grain animation, letterbox bars off. Greeting, "Namamasko po!", English meaning, voice, music, Replay, and credits appear with instant or short fades. Rendering uses `frameloop="demand"` so the device stays idle after the single render. A short calm caption in the UI notes the calmer mode.

### Audio design

- Two `HTMLAudioElement`s (looping background music and one-shot voice) routed through Web Audio `MediaElementAudioSourceNode` → `GainNode` → destination. This is required because iOS Safari ignores writes to `HTMLMediaElement.volume`; gain nodes make fade-in, ducking, and mute work consistently on phones. `AudioContext` is created/resumed in the tap gesture. If Web Audio is unavailable, fall back to `element.volume` fades. Fades use short `requestAnimationFrame`/GSAP gain tweens rather than extra dependencies.
- Music starts at 0 gain on tap, fades to a configured comfortable level over ~2.5s, loops. Gain target avoids clipping and sits below the voice. On mute, master gain goes to 0 (music/voice timeline keeps running so unmute restores the current moment cleanly); label/`aria-pressed` update instantly.
- Routing detail: each media element may only be connected to one `MediaElementSource` per page; the audio graph is created once and kept alive across Replay and StrictMode remounts. Audio element playback is unlocked synchronously inside the tap handler before async work, then the context is resumed. Voice uses the same graph, so later playback after the music has started is already unlocked.
- Voice privacy/publishing: `public/namamasko.mp3` is gitignored by default. Local `vercel --prod` deploys include the untracked file in the build output; a GitHub-triggered build will not. README explains both routes and how to force-add if the user prefers it in git.
- Voice file detection: fetch `/namamasko.mp3` (base-aware), confirm OK status, audio content type, and non-HTML payload before creating the audio element/object URL. Missing/HTML fallback response => treat as absent; scene still runs. Because Vite's dev fallback can return `index.html` with 200, content sniffing is required, not status alone.
- If a Vite `*.mp3` import is used for music, bundling gives hashed caching; for replaceability, music and voice live in `public/` and are referenced through a typed config. The chosen paths are documented in README/CREDITS. `namamasko.mp3` is user-supplied and may be added later; deployment includes it only if present at build time.
- Audio failures (autoplay rejection, decode error) are caught and logged once; visuals proceed.

### UI components

- `App`: owns show state (`loading`, `tap`, `playing`, `final`, `fallback`), phase, muted, reduced-motion, layout, and audio probe results; composes the Canvas and overlays.
- `Stage`: R3F `<Canvas>` with tiered DPR, shadows, frameloop, camera, lights, environment, and postprocessing; error boundary + WebGL detection.
- `ShowDirector`: lives inside Canvas; builds/caches the GSAP timeline, owns camera look-at updates, responsive keyframes, phase callbacks, reduced-motion path, and replay API.
- Scene components: `ChristmasTree`, `Star`, `Ornament`, `FairyLights`, `GiftPile`, `Ladder`, `WorkshopProps`, `Dwarf` + `GiftDwarf`/`TreeDwarf` variants, `Snowfall`, `GoldDust`, `StarBurst`, `Backdrop`, `Lights`.
- DOM overlays/components: `LoadingScreen`, `TapScreen`, `GreetingOverlay`, `Controls` (Mute), `ReplayButton`, `SiteFooter`, `FallbackGreeting`.
- Hooks/libs: `useDeviceTier`, `useReducedMotion`, `useDocumentVisibility` (pause timeline/audio when tab hidden), `useAudioDirector`, `audioProbe`, `cameraKeyframes`, `tierConfig`, `musicConfig`, `seed`/PRNG.
- Styling: `src/styles/tokens.css` for semantic color/type/motion tokens and `src/styles/app.css` for layout/components; no CSS framework added. Focus-visible rings, semantic `<main>`, `<button>`, `<footer>`, single `<h1>` per state, live region for phase announcements only where useful.

### Performance tiers

`useDeviceTier` combines `prefers-reduced-motion`, `navigator.deviceMemory`, `hardwareConcurrency`, `saveData`, viewport width, and WebGL capability into `low | mid | high`; `?tier=low|mid|high` debug override is available for testing and is undocumented in the UI.

| Setting | Low | Mid | High |
| --- | --- | --- | --- |
| DPR cap | 1 | 1.5 | 2 |
| Effect composer | none (CSS glow overlays) | Bloom + Vignette | Bloom + DOF + Vignette + subtle Noise |
| Shadows | off; fake blob contact shadows | 1024 map, limited casters | 2048 map |
| Snow / dust counts | ~140 / ~36 | ~320 / ~80 | ~560 / ~140 |
| Ornaments / lights | ~32 / ~40 | ~48 / ~56 | ~64 / ~72 |
| Antialias | off | on | on |
| Sparkle loops | reduced | normal | normal |

- Tier rules: low when `saveData`, `deviceMemory <= 2`, `hardwareConcurrency <= 4`, or WebGL1-only/software renderer; high only on desktop-class signals (wide viewport, non-coarse pointer, `hardwareConcurrency >= 8`, `deviceMemory >= 8` when reported); everything else, including most mid-range phones, is mid. Missing `deviceMemory` (Safari/Firefox) is treated as unknown, not low.
- Tier is chosen once per load; no per-frame quality oscillation. `dpr` is set on the Canvas and not changed mid-show (avoid render target churn). WebGL context loss shows the fallback greeting. `powerPreference: 'high-performance'` may be used on high tier only.
- Particle motion lives in `useFrame` with preallocated buffers and zero allocations per frame. Text is DOM, so it is not affected by DOF.
- Pause timeline when `document.hidden`; resume on return. Avoid multiple GSAP tickers.
- Measurable smoothness bar: during the tree-reveal camera move, **≥ 30 fps median** on the low-tier config under Playwright Chromium at `390×844` with 4× CPU throttling, and **≥ 45 fps median** on mid-tier config with 2× CPU throttling; unthrottled desktop WebKit/Chromium targets 60 fps. Measured from `requestAnimationFrame` deltas after a warm-up, reported honestly as emulator evidence; physical-phone performance is a stated limitation unless a real device is available to test.

### Accessibility

- Canvas is decorative (`aria-hidden`); all essential words, meaning, controls, and credits exist in semantic DOM.
- Letter-by-letter headline uses `aria-hidden` letters plus an `.sr-only` full phrase (or `aria-label`), so screen readers hear one clean sentence.
- Tap, Mute, and Replay are real `<button>` elements with visible labels and accessible names. Mute uses `aria-pressed`; status changes use a polite live region sparingly.
- Focus order: Tap → controls, Replay at the end; focus styles visible against dark backgrounds. On tap, focus moves to the show container; at finale, focus is not stolen automatically, but Replay is next in order and reachable. Mute always reachable.
- Contrast checked for ivory/gold text on midnight surfaces (body ≥ 4.5:1, large ≥ 3:1). Reduced-motion path covered above. Keyboard can complete every action. On-screen text never depends solely on color.
- Loading has text label, not just a spinner; failure fallback still shows the full greeting, meaning, audio if available, and credits.

### Error handling and edge cases

- WebGL unavailable/context creation error: render static midnight fallback with serif greeting, Namamasko po!, meaning, optional audio, and credits; no blank screen.
- Audio missing/rejected: visuals continue, footer reflects actual music used; no unhandled promise rejections.
- Resize/orientation change: layout updates; if the show is running, timeline is rebuilt for the new layout and seeks to the current time. If reduced motion, re-render stays in final framing.
- Visibility change: timeline and audio pause/resume; no time jump.
- Double-tap on Tap/Replay is idempotent (ignore while starting/replaying); Replay only functional at finale.
- Long text zoom / 200%: final overlay scrolls if needed and never hides Replay or footer.
- Safe-area insets on notched phones; no horizontal scroll at 320px.

### Music provenance and credits

- Research will check composition and recording rights separately, record candidate URLs, license text, and date checked in `CREDITS.md`. Evidence must be explicit; "free download" or streaming availability is not permission.
- If no properly licensed "Pasko Na Naman" recording is found, pick one royalty-free instrumental Christmas track with clear reuse terms, download only from the rights holder/official source, and label in both footer and credits: title, composer/artist, license name + URL, source URL, and "stand-in — not 'Pasko Na Naman'".
- `CREDITS.md` also lists fonts (Cormorant Garamond OFL, Manrope OFL), all original 3D/code assets, and the user-supplied `namamasko.mp3` (uncredited/licensed by user). The footer shows a compact, readable credit line with the same truth as `CREDITS.md`.

### Repository and deployment

- Initialize git in `merry-christmas-2027`; create public GitHub repo `leytofu/merry-christmas-2027`; push `main`.
- Vercel project name matches the chosen available address. Deploy production with Vercel CLI after login. If the chosen address is taken at creation time or Vercel appends a suffix, report the actual live URL immediately and do not claim the requested one.
- Add `vercel.json` only if needed (Vite output `dist` is auto-detected); SPA has one route, so no rewrite rule is required. Include caching headers only if simple and useful.
- `README.md` covers local dev, build, where to drop `namamasko.mp3`, how to swap music, tier overrides, and deploy steps.
- A short Obsidian project note under `01-Projects/Merry-Christmas-2027/` records the live URLs, stack, asset/license decisions, and validation results. No vault-scale edits.

### Validation plan

- `npm run build` (includes `tsc -b`) passes with zero TypeScript errors; `npm run lint` if ESLint is added; otherwise rely on `tsc` + build.
- Pure logic tests (Node's built-in test runner or a lightweight script) for device-tier classification, audio payload sniffing, camera/layout helpers, and letter-splitting of the greeting.
- Browser checks with Playwright at 320×568, 390×844, 844×390 (phone landscape), 768×1024, 1024×768, and 1440×900 in Chromium, plus a WebKit run at 390×844 for Safari-class behavior: loading → tap → scene phases → finale; screenshots of tap, workshop, reveal, star, greeting, finale. Verify no horizontal overflow, text visible, Replay/Mute usable, no console errors. If Playwright WebKit cannot launch in this environment, report the gap rather than claim Safari coverage.
- Forced low-tier and reduced-motion runs: verify no composer/low counts as applicable, static finale in reduced motion, and functional audio fallback when `namamasko.mp3` is absent. Optionally test with a temporary generated silent/tone clip (gitignored, removed after the check) to confirm voice detection, ducking, and restore; play the real fallback music in the browser to confirm no console/media errors. FPS probe uses `requestAnimationFrame` deltas during the reveal and records the measured median for low/mid configs.
- Audio checks: confirm files exist, URL/content-type okay, play/pause/mute/replay logic via code and browser events; cannot verify subjective loudness by ear.
- Deployed URL: `curl` returns 200, production page loads, and final live link is recorded.

## Decisions Left to the Builder

- Exact camera keyframe coordinates, world dimensions, lighting intensities, and particle counts within the stated tiers; tuned via browser screenshots.
- Exact procedural geometry recipes for tree, dwarfs, and star (within the described look).
- Exact timeline durations, subject to the ~50–58s target and voice clip behavior.
- Choice of fallback royalty-free track once licensing is verified ("Deck the Halls A" is the current verified candidate).
- Internal file names and helper decomposition, following the component map above.
- Whether to add ESLint or a test framework if Node's built-in tooling covers the small logic tests.

## Calls Made After Builder Check (user may override)

- **Voice clip privacy**: `public/namamasko.mp3` is gitignored and supplied locally at deploy time rather than committed to the public repo. If no file is supplied, the show simply runs without voice. Say so if you want it committed instead.
- **Browser targets**: current iOS Safari, Android Chrome, desktop browsers; automated verification in Chromium and WebKit (emulated, not physical devices). Phone landscape is included in the layout and test matrix.
- **Smoothness bar**: low tier ≥ 30 fps and mid tier ≥ 45 fps median during the tree reveal under the CPU-throttled Playwright conditions above; reported as emulator evidence, not a physical-phone guarantee.
- **Audio implementation**: Web Audio gain graph over the media elements so iOS fades/duck/mute work; element-volume fallback if Web Audio is unavailable.
- **Repo visibility**: public GitHub repository under `leytofu`, since the requested deliverable is a shareable link.

## Open Decision for the User

1. **Vercel address**: `merry-christmas-2027.vercel.app` is taken. Confirm one of the recommended alternatives (`merry-christmas-2027-leychar.vercel.app`, `merry-christmas-2027-leytofu.vercel.app`, `namamasko-2027.vercel.app`) or propose another available name. GitHub repo remains `merry-christmas-2027`.
2. **Design approval**: approve the document as written, including the calls above, so implementation can start.
3. **Vercel authentication**: deployment needs the user's Vercel login/token. The user can run `npx vercel login` or provide another authenticated route when the build is ready. This is a deployment prerequisite, not a blocker for building/testing.
