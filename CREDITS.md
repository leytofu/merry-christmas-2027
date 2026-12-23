# Credits & Licences

## Music

**Current track: a clearly labelled stand-in — not "Pasko Na Naman".**

- **Title:** "Deck the Halls A" (traditional Welsh carol, public-domain melody)
- **Artist / recording owner:** Kevin MacLeod (incompetech.com)
- **Licence:** Creative Commons Attribution 4.0 International (CC BY 4.0) — https://creativecommons.org/licenses/by/4.0/
- **Official track page:** https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100263
- **Downloaded from:** https://incompetech.com/music/royalty-free/mp3-royaltyfree/Deck%20the%20Halls%20A.mp3
- **ISRC:** USUAN1100263 · 4:07 · slow piano solo
- **Required credit (shown in the site footer and here):**
  > "Deck the Halls A" Kevin MacLeod (incompetech.com), licensed under Creative Commons: By Attribution 4.0, https://creativecommons.org/licenses/by/4.0/
- **Why this track:** the brief asks for an instrumental "Pasko Na Naman" only when the composition and the recording rights can both be confirmed. Searches surfaced streaming uploads (SoundCloud/YouTube) and mirrors of the song, but no explicit licence or permission covering public website use for both the song and a specific recording. Nothing was ripped from a streaming service. This CC BY 4.0 recording is a royalty-free instrumental Christmas track used as a temporary stand-in, saved as `public/christmas-instrumental.mp3`.
- **Licence check date:** 2026-12-24. Source pages: Incompetech FAQ (states music is licensed under Creative Commons By Attribution 4.0) and Incompetech music catalogue entry `pieces.json` (title, ISRC, description). Re-check the licence before any future reuse.

If a properly licensed "Pasko Na Naman" recording is approved later: replace `public/christmas-instrumental.mp3` with `public/pasko-na-naman.mp3`, update `src/lib/musicConfig.ts`, this file, and the footer credit.

## Voice clip

`public/namamasko.mp3` is optional and supplied by the site owner. It is **not included** in this repository or in the original build; if added locally, it is gitignored and played only on the deployed site when present. All rights remain with the owner.

## Typeface

- **Cormorant Garamond** — Christian Thalmann (Catharsis Fonts), SIL Open Font License 1.1. Self-hosted via `@fontsource/cormorant-garamond` (v5.3.1). https://fontsource.org/fonts/cormorant-garamond
- **Manrope** — Mikhail Sharanda, SIL Open Font License 1.1. Self-hosted via `@fontsource/manrope` (v5.3.2). https://fontsource.org/fonts/manrope

## 3D, graphics and code

All 3D models, materials, particle systems, textures, UI, and animation code in this project are original procedural work created for this site (React Three Fiber, drei, three.js, postprocessing, GSAP). No third-party 3D models, stock images, or textures are used. The favicon is an original SVG.

## Libraries

React, Vite, TypeScript, three.js, React Three Fiber, drei, postprocessing, GSAP, Vitest (development only). GSAP is free to use under its standard licence; see https://gsap.com/standard-license/.
