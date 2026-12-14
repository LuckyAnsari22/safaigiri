# 3D asset licences

There are **no external 3D assets** in this project and no GLB file. Every visual is original work by the project author, released under the project's MIT licence:

| Asset | Origin | Location |
|---|---|---|
| Dusty (cream bear mascot, 5 states) | Original SVG drawn in code | `src/lib/brand/dusty.ts`, `public/assets/mascot/*.svg` |
| SOL Recovery Jar (3D) | Original; lathe-turned glass, cylinders, torus and instanced spheres built in three.js at runtime | `src/app/components/hero/RecoveryJar3D.tsx` |
| SOL Recovery Jar (SVG fallback) | Original SVG | `src/app/components/hero/JarSvg.tsx` |
| Coin emblem | A plain ring and dot. It is not the Solana logo or any brand mark | same files |

Nothing was downloaded from Quaternius, Kenney, Poly Pizza or Meshy, so no attribution is required. If an external asset is added later, record it here: name, creator, source and model-page URL, exact licence and version, licence URL, commercial use, attribution wording, modifications, local path.

## Video: green particles background (added 14 Dec 2026)
- **Title:** "Glowing Green Particles in Abstract Dark Space", by Colin Jones (Pexels user `larchmedia`).
- **Source:** https://www.pexels.com/video/glowing-green-particles-in-abstract-dark-space-35270173/ (file `14941280_1920_1080_24fps.mp4`, 77,349,377 bytes, 1920x1080, 24 fps, 120 s).
- **Licence:** Pexels License (https://www.pexels.com/license/): free to use and modify, attribution not required. Not allowed: reselling unaltered copies, implying endorsement, redistributing on stock platforms. Attribution is given here anyway.
- **What is in this repository:** only a derived poster frame (`public/assets/video/particles-poster.webp`, a 1280x720 still, WebP). The 77 MB original is kept outside the repository and is not committed.
- **Status of the second candidate** (Pixabay 5229, "Abstract green particle spiral" by tommyvideo): **not downloaded**. Pixabay served an anti-bot check to scripted requests; it was not bypassed. Download it by hand from the page if wanted.

## Video scenes (added 14 Dec 2026)
Nine 10-second, 1280x720, 24 fps H.264 loops in `public/assets/video/` (names: ambient-landscape, accumulation, investigation, decision, transaction, receipt, final-state, jar-fill, paper-wipe), each with a `.webp` poster frame made from the clip.
- **Origin:** provided by the project owner. Original filenames were `gemini_generated_video_*.mp4`, so they were generated with Google's Gemini video tool from the owner's prompts and reference art.
- **Licence:** the project owner is responsible for confirming that the generator's terms allow this use (a public, commercial-style hackathon submission). Not verified here.
- **Contents:** illustrations only: no real prices, tickers, logos or people. The UI states that they are illustrations, never data. The clips may carry an audio track; they are always played muted.
- **Mascot:** the clips show a cream bear. Dusty was redrawn on 14 Dec 2026 as an original SVG bear to match (`src/lib/brand/dusty.ts`); it is not traced from the clips.
