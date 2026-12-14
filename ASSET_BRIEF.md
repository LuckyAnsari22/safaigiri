# Asset brief: exactly what to make and send

Principle: **generated video is for mood only. Anything that shows data (prices, liquidity, receipts, signatures) is built in code from real data.** A baked video of a "token losing value" would be fabricated data. Do not make one.

Priority: **M** must have, **S** should have, **C** could have. If time is short, deliver only the M items.

## Rules for every asset

- No numbers, tickers, price tags, charts with axes, wallet addresses, or readable text inside generated video or images. We overlay all real text in code.
- No third-party logos (Phantom, Solana, CoinGecko, Jupiter). We add attribution and logos ourselves where allowed.
- No real people or faces. No "get rich" imagery: no gold, rockets, stacks of money, moon, lambos.
- Palette to match the product: warm paper `#fff3d6`, ink `#1b1b1b`, butter `#ffdf5e`, pink `#ffb3d9`, lavender `#cbc4ff`, sage `#b4e39b`, sky `#b9ddff`, coral `#ff7a59`. (If the creative direction moves to the editorial paper-and-ink look, the same assets work: tell me and I will tint them.)
- Check frames for garbled or fake text before sending.
- You must own, or have licence to use and publish, every asset. Say where each came from (tool and licence) in a text file next to it. Third-party assets keep their own licences.
- No audio track in any video (we never autoplay sound). Send the file with audio removed.
- Delivery: put files in a folder and tell me the path. I will optimise, add posters, and wire them. Do not put keys or seed phrases anywhere.

## Video and animation assets

| # | Pri | Name | Scene and where it appears | Purpose | Visual subject | Duration | Aspect and resolution | Alpha | Format | Size target | Loop | Mobile alternative |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| V1 | M | `hero-accumulation` | Scene 1. Landing hero background, and first 3 seconds of the demo video | Show assets piling into a wallet; more assets, not more understanding | Abstract tokens (plain discs and rounded shapes, no symbols) drifting into a soft paper-craft wallet or jar; slowly crowding; calm, slightly overwhelming | 8 to 10 s | 16:9, 1920x1080 | No | MP4 H.264 and WebM VP9, plus a WebP poster (first frame) | MP4 ≤ 2.5 MB, WebM ≤ 2 MB | Seamless loop | `hero-accumulation-m`: 9:16, 720x1280, ≤ 1.2 MB, or the poster only |
| V2 | S | `closing-clarity` | Scene 7. End of landing page and last 5 s of the demo video | Calm resolution: the same wallet, now ordered | The jar and Dusty at rest; items sorted onto tidy shelves or into five trays; nothing glowing, no money imagery | 6 s | 16:9, 1920x1080 | No | MP4 + WebM + WebP poster | ≤ 2 MB | Play once, hold last frame | Poster only |
| V3 | C | `investigation-ambient` | Scene 3 background, behind the audit loading sequence | Subtle sense of "looking" | Slow scan line or magnifier moving across a grid of blank cards | 6 s | 16:9, 1280x720 | No | WebM + MP4 | ≤ 1 MB | Seamless loop | Static poster |

Generation prompt starters (adapt to your tool):

- V1: *"Calm paper-craft animation, top-down, soft warm cream background, plain pastel round tokens in butter yellow, pink, lavender, sage and sky drifting from the edges into a simple open jar, the jar slowly becoming crowded, gentle motion, no text, no symbols, no logos, no coins with markings, seamless loop, 16:9."*
- V2: *"Same paper-craft style, a small friendly dust-explorer mascot beside a clear jar, items now sorted neatly into five small trays, still and calm, soft light, no text, no money, 16:9."*

## Mascot (Dusty) and jar

| # | Pri | Name | Where it appears | Subject | Spec | Alpha | Format | Size | Loop |
|---|---|---|---|---|---|---|---|---|---|
| D1 | M | `dusty-states` | Hero, empty states, audit loading, success, error | One mascot in 6 states: idle, investigating (magnifier), thinking, shrug (REVIEW), success, error-calm | Spritesheet or 6 short clips; 512x512 each; consistent proportions and line weight with the current mascot in `public/assets/mascot` | **Yes** | PNG spritesheet (12 fps, max 12 frames per state) or WebM with alpha, plus a static PNG per state | ≤ 400 KB total | Idle loops; others play once and hold |
| D2 | S | `jar-glb` | Hero and receipt (the recovery jar) | Replace the current procedural jar with a better model, optional | GLB, ≤ 25k triangles, Draco, one PBR material set; transparent glass look that still reads on a phone | n/a | `.glb` | ≤ 1.5 MB | n/a (we animate fill level in code) |

Mobile alternative for both: the static PNG per state and the existing SVG jar (already in the repo as a fallback).

## Stills, textures and share images

| # | Pri | Name | Where it appears | Subject | Spec | Alpha | Format | Size |
|---|---|---|---|---|---|---|---|---|
| I1 | M | `og-image` | Link previews (Twitter/Discord/Earn) | Logo, headline "Know what you own", a tidy mascot-and-jar | 1200x630 | No | PNG or JPG | ≤ 300 KB |
| I2 | M | `readme-shots` | README and Earn form | 2 to 4 real screenshots or GIFs: audit result, Exit Check slider, receipt (I take these from the real app once deployed) | 1600x1000 | No | PNG, GIF ≤ 5 MB | n/a |
| I3 | S | `paper-texture` | Receipt and card backgrounds, very subtle | Tileable warm paper grain | 512x512 tile | No | WebP | ≤ 60 KB |
| I4 | S | `receipt-tear` | Receipt top and bottom edge | Torn or zigzag edge (I can draw this in SVG if you prefer; tell me) | SVG | Yes | SVG | ≤ 5 KB |
| I5 | C | `ink-stamps` | Decision states, receipt: KEEP, EXIT, CLOSE, BURN, REVIEW as ink stamps | Hand-stamped look, each with a **distinct shape** so it reads without colour | 512x512 each | Yes | SVG (preferred) or PNG | ≤ 20 KB each |

## What I will make in code (you do not need to supply these)

- The five decision glyphs and evidence icons (SVG, 24px grid, 2px stroke).
- The three-number "displayed value vs liquidity vs exit" visual, from real data.
- The audit loading sequence, tied to real network steps.
- The exit curve, haircut meter, transaction preview and the receipt printing animation.
- Reduced-motion and Quiet-mode versions of all of the above.

## Handling rules I will apply when integrating

- Video: `preload="none"`, poster first, lazy-load on scroll, pause when off-screen, `muted playsinline`, never autoplay audio.
- Reduced motion or Quiet mode: poster only, no video.
- Mobile gets the small video or the poster, chosen with `matchMedia`.
- Explicit width and height on every media element so nothing shifts.
- A static fallback for every animation, so a judge on a slow connection still sees the story.

## Delivery checklist

- [ ] V1 desktop and mobile, with poster
- [ ] D1 six mascot states with alpha
- [ ] I1 OG image
- [ ] A one-line licence note per file
- [ ] Optional: V2, D2, I3, I4, I5, V3
- [ ] Nothing contains text, numbers, logos or real faces
