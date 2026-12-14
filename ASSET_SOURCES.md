# Asset sources: what to use, what to avoid, and what I checked

Checked 14 Dec 2026. **I opened only four pages** (Pexels video, Pexels licence, one Pixabay video, LottieFiles "jar"). Everything else below is classified from the kind of site, not from reading the page, and is marked **[to verify]**. I did not download anything yet.

## Direction these references imply (my recommendation)

Your references point to a **dark emerald stage** with layered paper-cut greens, fintech dashboard density, and game-style progress (level map, stage select, level complete). The scene prompts also use a dark green plate. That conflicts with the pastel skin I built from the Cosmos reference.

Recommended resolution: **dark emerald for the world and the investigation; warm cream paper for the cards that carry evidence and for the receipt.** It reads as "an audit instrument on a dark desk, printing paper evidence", it matches the editorial brief, and it fixes the contrast problem of text on bright pastels. The seven chapters already work as a level map, so the game-UI references apply to the chapter strip and to the "level complete" receipt moment, never to money or XP for transactions.

## Use rules by source type

| Source | Use | Licence status |
|---|---|---|
| Pexels video and photos | **Ship** (after transcoding) | Verified on the licence page: free, attribution not required, modification allowed, no implying endorsement, no reselling unaltered copies |
| Pixabay video, photos, sound | **Ship** | Page states "Free for use under the Pixabay Content License"; I did not read the full terms **[to verify]** |
| Unsplash photos (not Unsplash+) | **Ship** for textures | **[to verify]**; the Unsplash+ photo you flagged is paid: do not use |
| Mixkit video | Ship | **[to verify]** (Mixkit has its own free licence) |
| Videvo (green bokeh, particle waves) | Skip or credit | You noted one needs credit; **[to verify]** each clip's licence before use |
| LottieFiles free animations | Ship selectively | Each animation has its own licence **[to verify per file]**; no sign-in-only or premium files |
| Rive community files | Ship selectively | Per-file licence **[to verify]**; check the runtime is needed (adds a dependency) |
| Freesound | Sound, only CC0 or CC-BY | **[to verify]** each; CC-BY needs credit in the README |
| GIPHY, Tenor GIFs | **Reference only** | Uploaded by third parties, rights unclear; never ship |
| Dribbble, Contra, Behance, Pinterest, Game UI Database, Interface In Game, Abduzeedo, Codrops, Creative Boom | **Reference only** | Other people's designs and artwork. Take mood and layout principles; do **not** copy layouts, characters, or images. Codrops code demos have their own licences **[to verify]** if we adapt any |
| Cosmos | Reference only | Saved boards need a login; the item you shared is someone's design |

## Map: your references to our product

| Need | Reference group | What we take | Ship asset |
|---|---|---|---|
| Dark emerald look, depth | Dribbble fintech, Contra, Abduzeedo | Dark surface, one accent, dense numeric typography, soft glow | None: CSS tokens |
| Paper-cut layered backdrop | Pinterest paper-cut green | Layered shapes with shadow between layers | Build in SVG/CSS (original), or generate |
| Level map / progress | Game UI Database, Interface In Game, Dribbble game UI | Stage select strip, path with nodes, level-complete card | Build in code |
| Background plate for investigation | Pexels/Pixabay green particles, bokeh | Subtle drifting particles | **Pexels 35270173** and/or **Pixabay 5229** |
| Preloader / loading | Lottie and Rive loaders | A calm fill or ring | Prefer our own SVG; Lottie only if one fits |
| Success tick | Lottie check marks | A quiet tick on confirmation | One Lottie check, licence checked |
| Stamp / approved | GIPHY, Tenor | The idea of an ink stamp | **Draw our own SVG stamps** (five states, distinct shapes) |
| Textures | Unsplash, Pexels emerald | Subtle grain | Prefer generated noise in CSS; or one Pexels/Unsplash image, transcoded |
| Mascot | Dribbble, Contra, Creative Boom (dust-made characters) | Inspiration only | Keep Dusty; do not copy these characters |
| Sound | Pixabay, Freesound | Soft paper swipe on receipt, soft chime on confirm | Optional, **off by default**, plays only on a user click, never autoplay |

## Candidates I can actually vouch for

| Candidate | Source | What I verified | Planned use |
|---|---|---|---|
| "Glowing Green Particles in Abstract Dark Space" by Colin Jones | https://www.pexels.com/video/glowing-green-particles-in-abstract-dark-space-35270173/ | Pexels free licence; 1920x1080, 16:9, 32 s; file size not shown on the page | Background plate for the investigation; I would cut an 8 s loop and re-encode to WebM/MP4 at 1280x720, target ≤ 1.2 MB, plus poster |
| "Abstract green particle spiral" by tommyvideo | https://pixabay.com/videos/abstract-particle-green-background-5229/ | Pixabay Content License line shown; duration and size not shown | Alternate plate or the preloader |
| Money-jar Lottie packs | https://lottiefiles.com/free-animations/jar | Exists (23 jar animations, "Money Jars" pack of 13) | **Probably not**: a stock jar will clash with Dusty's jar; ours stays |

## More sources worth using (all **[to verify]** before download)

- **Icons:** Lucide or Phosphor (open-source icon sets) for the evidence icons, if not drawn by hand.
- **Fonts:** Google Fonts. A condensed or editorial display font plus the mono we already use. Free under the Open Font Licence.
- **Textures:** ambientCG and Poly Haven publish CC0 paper and surface textures. Good for receipt paper and the paper-cut layers.
- **Sound:** Kenney's UI and interface sound packs are CC0.
- **3D (only if a better jar is wanted):** Quaternius and Kenney publish CC0 low-poly models. Our procedural jar already works; this is optional.
- **Generated plates:** your Scene 3 and Scene 7 prompts (image-to-video) remain the best route for the mascot scenes. The Canva connector in this session can also generate images and video, but that uploads prompts and reference art to Canva, so I will use it only if you say so.

## What I need from you

Approval to download exactly these two files, which I would then transcode and inspect (run in an isolated folder, never executed):

1. Pexels video 35270173 (Colin Jones, free licence), the 1920x1080 MP4 via the page's "Free download" link; size not shown, likely tens of MB.
2. Pixabay video 5229 (tommyvideo), the smallest HD rendition; size not shown.

I will then (a) record their licence text in `public/assets/ASSET-LICENSES.md`, (b) cut and compress them, and (c) wire them in with poster, reduced-motion fallback and lazy-loading.
