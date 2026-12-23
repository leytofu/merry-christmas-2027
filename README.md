# A Christmas Wish · Merry Christmas 2027

A cinematic 3D Christmas greeting built with React, TypeScript, Vite, React Three Fiber, drei, postprocessing and GSAP. Six storybook dwarfs trim an emerald tree, hang presents, fix the lights and wave at the end while the greeting unfolds letter by letter.

Live site: <https://merry-christmas-2027-leychar.vercel.app>

## Run locally

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm test       # unit tests (show logic, camera, tier, audio probe)
pnpm build      # type-check + production build into dist/
pnpm preview    # serve the production build
```

Requires Node 20+ and pnpm.

## The show

1. Loading card → **Tap to begin** (the tap unlocks audio).
2. Fade-from-black intro with cinema bars and a push toward the dark tree silhouette.
3. Workshop lights come up: three gift-bearers walk in and place presents, one dwarf hangs an ornament from the ladder, one untangles the string lights, one steadies the ladder.
4. The camera spirals from the base to the crown as the tree lights up ornament by ornament.
5. The gold star opens like a flower with a golden burst.
6. **Merry Christmas** appears letter by letter, then **Namamasko po!** and its meaning, *"I've come for my Christmas gift, please!"*
7. Pull back to the full diorama, all six dwarfs wave, and **Replay** appears.

Total runtime is about 50 seconds. The mute button is always available in the top-right corner.

## Music and the optional voice clip

- The site ships with a royalty-free instrumental stand-in, **"Deck the Halls A" by Kevin MacLeod (incompetech.com)**, CC BY 4.0. It is **not** "Pasko Na Naman". The footer and [CREDITS.md](./CREDITS.md) say so explicitly.
- "Pasko Na Naman" is only used if both the composition and a specific recording are properly licensed. No streaming audio was ripped. See `CREDITS.md` for how to swap the track.
- `public/namamasko.mp3` is an optional voice clip. It is gitignored and not shipped. Drop your own recording at that path before building/deploying and the site will detect it, duck the music under it at the "Namamasko po!" moment, and restore the music when it ends. Without the file the show runs normally.
- Audio uses two `HTMLAudioElement`s routed through Web Audio gain nodes (iOS ignores `element.volume`), with an `element.volume` fallback. Music fades in on tap, loops, pauses when the tab is hidden and resumes on return.

## Accessibility and devices

- `prefers-reduced-motion: reduce` shows a calm, fully lit final diorama with short text fades; music, mute, voice and Replay still work.
- All words live in semantic DOM overlays; the canvas is decorative (`aria-hidden`). Focus moves to the show container on start, and phase changes are announced in a polite live region.
- Portrait phones get the diorama in the top ~60% and a midnight panel for the greeting below; compact landscape phones get a split layout with a scrollable greeting card; desktop keeps a single-line headline in the lower third.
- If WebGL is unavailable or the context is lost, a static fallback greeting with music controls is shown.

## Performance tiers

A tier is chosen once per page load from device hints (save-data, memory, cores, WebGL2, pointer, width) and can be overridden for testing with `?tier=low`, `?tier=mid` or `?tier=high`.

| Tier | DPR | Shadows | Post-processing | Particles |
| --- | --- | --- | --- | --- |
| low | 1 | off | none (CSS glow) | reduced |
| mid | ≤1.5 | 1024 | bloom, vignette, tone mapping | medium |
| high | ≤2 | 2048 | bloom, DOF, noise, vignette, tone mapping | full |

## Project layout

```
src/
  App.tsx                 app state machine (loading → tap → playing / fallback)
  components/             DOM overlays: loading, tap, greeting, letterbox, controls, footer, fallback, Stage
  hooks/                  reduced-motion and device-tier detection
  lib/                    camera keyframes, timeline marks, story copy, audio engine, audio probe, tier logic, tree data
  three/                  procedural 3D scene: tree, star, dwarfs, gifts, ladder, props, snowfall, gold dust, post FX, ShowDirector
  styles/                 design tokens and layout CSS
public/
  christmas-instrumental.mp3   stand-in track (CC BY 4.0)
  favicon.svg
docs/superpowers/         design spec and implementation plan
CREDITS.md                music, font and asset licences
```

## Credits

See [CREDITS.md](./CREDITS.md). All 3D models, materials, particles and UI are original procedural work; fonts are self-hosted via `@fontsource` (Cormorant Garamond and Manrope, SIL OFL 1.1).
