# Research prompts for the next build phase

How to use: run **Prompt 0** to get everything in one report, or run **Prompts 1-7** one at a time and paste each answer back. Ask the research tool to give a link for every claim, to say "not verified" where it could not open the page, and to never invent a licence.

## Shared context (already included in every prompt below)

> I am building a hackathon app for the Solana "Long Tail" hackathon (Consumer track, judged on: usefulness for someone new to crypto, CoinGecko data driving the product, end-to-end working from the README, meaningful Solana use, design and a 3-minute demo video). The app is a Solana wallet cleanup tool. You paste a wallet address; for each token it decides sell / close / burn / keep from live liquidity data and shows an "Exit Check": a slider that says "if you sold $X you would get about $Y", a haircut meter, a price-vs-size curve, and "We will not guess" cards when data is too thin. A signed cleanup closes empty token accounts (returns SOL rent) and burns dead tokens, with a practice run, a hold-to-confirm for burns, and a lamport-exact receipt. Stack: Next.js 16 (App Router), React 19, TypeScript, hand-made SVG charts, deployed on Vercel free tier. Visual style today: "Receipt" (paper, ink, dashed tear lines, mono numbers). Deadline: submit by Tue 15 Dec 2026; I have about 3 days. The project is non-custodial and handles real money, so trust and honesty come before fun.
> Hard rules for anything you recommend: it must run in a browser on a phone, respect `prefers-reduced-motion`, stay under the performance budget I give, have a licence I can use in an open-source MIT repo and a public demo (list the exact licence and attribution wording), and must not use trademarked names or characters.

---

## Prompt 0: everything in one report

> [Shared context above.] Produce one build-ready report with these sections, in this order, each with sources, licences, file sizes and a "verified / not verified" tag: (1) name shortlist and brand direction, (2) animated logo, (3) mascot and 3D, (4) gamification system, (5) motion design system, (6) video and hero loops, (7) sound, (8) asset delivery formats and performance budget, (9) a 3-day build order with what to cut first if time runs out, (10) risks and what judges could dislike. Use the detailed instructions of Prompts 1-7 for each section. End with a table of every asset or library: name, link, licence, size, where it is used.

---

## Prompt 1: name and brand

> [Shared context.] Suggest 15 names for this product. Constraints: 1-2 words, easy to say, no trademarked words (for example "Dustbuster" and "Safaigirier" brands), works for a playful and trustworthy wallet-cleanup-plus-exit-value tool, not "rug", "moon", "pump", "gem" or other trading slang. For each name give: the idea, a one-line tagline, how it sounds said aloud, a possible mascot or logo concept, and whether the .com, .app, .xyz and an X handle look free (use real lookups and tell me which you could not check; do not guess). Rank your top 3 and explain the risk of each (confusion with an existing crypto project, trademark, awkward meaning in Hindi or other major languages). My own candidates, to judge honestly: Dustwisp, Exitwise, Pocketquest, Glint, Tidepool.

## Prompt 2: animated logo

> [Shared context.] For the chosen name (or my top 3), design an animated logo I can build in about two hours as SVG + CSS or Lottie. Give: 3 distinct concepts with a written description precise enough to draw (shapes, coordinates or proportions, colours with hex values and contrast ratios on a paper background #F7F3EA), the animation storyboard (load-in under 1.2 s, hover state, a "loading" loop, a success burst), a static favicon at 32 px and 16 px, and an OG-image version. Show examples of real products with excellent animated logos or loaders and say what makes them work. Name free tools for authoring (for example LottieFiles, Rive, SVGator) with their free-tier limits and licences. The animation must still read as a clear static logo when motion is off.

## Prompt 3: mascot and 3D

> [Shared context.] I want a small mascot and one hero 3D object that fits a "wallet cleanup, find the dust, get SOL back" story, and that loads lazily without hurting performance. Research: (a) 3D libraries for Next.js 16 / React 19 (three.js, react-three-fiber, drei, Spline, model-viewer): current versions, bundle size added, known React 19 compatibility, SSR/hydration pitfalls and the dynamic import pattern; (b) where to get a free low-poly glTF/GLB model or how to make one fast (Blender workflow, Spline, Meshy/other generators): file size target under 400 KB, poly count, Draco/meshopt compression, texture sizes; (c) 5 concrete ideas for the 3D object or mascot (for example a coin being vacuumed up, a receipt that unrolls, a dust sprite), each with the animation it performs and how to fall back to a 2D SVG on slow devices or when reduced motion is on; (d) licences: list exact licence text for each model source (CC0, CC-BY need attribution wording, avoid CC-NC). Include a frame-rate and battery check method for a mid-range Android phone.

## Prompt 4: gamification system

> [Shared context.] Design a gamification layer that makes the app fun and builds understanding, without pushing anyone toward risky actions. Required guardrails: no rewards, XP or streaks for burning tokens or for spending more; no gambling-like mechanics (loot boxes, spins, random rewards); no token, points-for-money or airdrop promises; no leaderboard that exposes wallet balances or addresses; no fake urgency or countdowns; everything must be derived from real data and stored only in the browser (localStorage), with a one-click reset. Research how successful products do this ethically (Duolingo, Revoke.cash-style safety flows, Monkeytype, Wordle, Strava, GitHub contribution graph, Pokémon-style collections, Linear's onboarding) and cite sources. Then design: (1) XP and levels earned by learning and safe behaviour (reading evidence, trying the practice run, closing empty accounts, checking a token against Jupiter), (2) 8-12 achievements with exact unlock rules and badge art ideas, (3) quests/daily-style prompts that teach one idea each ("find a token you cannot sell"), (4) a "tidiness score" 0-100 with a transparent formula, (5) a collection or "field guide" of token types encountered (healthy, thin, stuck, frozen), (6) a share card, (7) the success moment after a real cleanup (count-up, confetti alternative that respects reduced motion), (8) how to show all of it to a newcomer in under 10 seconds and how a judge will see it in a 3-minute video. Give the data model as JSON and the events I must track. Say which parts to cut first if I only have 6 hours.

## Prompt 5: motion design system

> [Shared context.] Create a motion design system for the whole app: easing curves and durations as tokens, a list of every place that should animate (landing hero, address input, scan progress, verdict cards entering, grouped headers, evidence drawer, slider and number change, curve drawing, haircut meter needle, "We will not guess" card, practice run steps, hold-to-confirm, signing, receipt, success, errors, page transitions), what each animation communicates, its duration, and its reduced-motion alternative. Compare libraries for Next.js 16 / React 19: CSS only, Motion (framer-motion), GSAP (check its current licence terms for free use), Lottie, Rive, View Transitions API: size, learning curve, browser support, SSR notes. Recommend the smallest set. Give copy-paste code patterns for: number count-up, staggered list entry, SVG path draw, shared-element transition between the scan list and the token page, a hold-to-confirm ring, and a skeleton shimmer. List accessibility rules (vestibular safety, no flashing over 3 per second, focus management after animation).

## Prompt 6: video and hero loops

> [Shared context.] Two different video jobs. (A) Short looping videos or animations inside the app (landing hero, empty states, success moment): research formats (WebM VP9/AV1 vs MP4 H.264 vs animated SVG/Lottie vs CSS), size targets (under 1.5 MB each), poster images, autoplay/mute/playsinline rules on iOS, lazy loading, and how Next.js 16 serves them. Suggest 5 concrete clips and how to produce each cheaply (screen capture + edit, Blender render, After Effects/Rive, AI video generation with its licence and "no real person or brand" limits). (B) The 3-minute submission video: shot list, pacing, an opening hook of 15 seconds that wins judges, voice-over script structure for a non-native English speaker, captions, OBS settings, free editors and their watermark/licence terms, thumbnail, YouTube unlisted checks. Cite examples of winning crypto hackathon demo videos and what they did in the first 20 seconds (only describe what you actually watched; say if you could not).

## Prompt 7: sound (optional)

> [Shared context.] Should the app have sound? Give a recommendation with reasons. If yes: 6 tiny UI sounds (tap, scan done, achievement, success, error, hold-to-confirm tick), muted by default with a visible toggle, under 20 KB each, from sources with licences I can use in MIT open source (CC0 preferred), and the Web Audio / HTML audio pattern that works on iOS Safari after a user gesture. If no music is recommended, say so.

---

## What to send back to me

For each prompt, paste the full answer. I will turn it into code. I need, at minimum: the chosen **name**, the logo concept, the list of **assets with licences and download links** (or the files themselves), and the gamification **rules table**. Assets go into `public/` in these formats: SVG (logos, badges), Lottie JSON or WebM (animations), GLB with Draco (3D), MP3 or OGG (sound).
