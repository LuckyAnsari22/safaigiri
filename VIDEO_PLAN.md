# Video plan: in-app clips (A) and the 3-minute submission video (B)

Honesty note on research: I cannot watch videos in this environment, so I did **not** watch any winning hackathon demo and I will not describe one. Section B.8 lists what the written guidance from Colosseum and Superteam says, and gives you a worksheet to study real winners yourself in 30 minutes.

---

# Part A: short looping videos inside the app

## A.1 Should this be video at all?

Our hero, empty states and success moment are already live (SVG Dusty, an on-demand 3D jar, CSS stamp). Those cost 0 bytes of video and stay sharp at any size. **Use video only for things that are a recording of the real UI** (the explainer clips below). Everything that is a drawing stays SVG or CSS.

## A.2 Format comparison

| Format | Size for a 4 s, 640 px loop | Browser notes | Use for |
|---|---|---|---|
| **CSS / SVG animation** | 1-10 KB | Universal; crisp; respects `prefers-reduced-motion` in CSS | Dusty, stamps, shimmer, tick marks (the default choice) |
| **Animated SVG (SMIL)** | Small | Works but harder to control and pause than CSS | Avoid; use CSS animation on inline SVG |
| **MP4 H.264** | 150-500 KB | Plays everywhere, including iOS | The safe fallback source |
| **WebM VP9** | 80-300 KB (usually smaller than H.264) | Safari plays WebM on macOS 14.1+ (April 2021) and iOS 15+ (September 2021) per [MacRumors](https://www.macrumors.com/2021/02/18/safari-to-support-webm-after-11-years/); VP9 inside an MP4 container has reported Safari problems, so keep VP9 in `.webm` | Primary source for modern browsers |
| **WebM AV1** | Smallest | [caniuse](https://caniuse.com/av1) lists Safari 17 to 26.x as only partial support; slow to encode | Optional first source if you want to save a further 20-30%; always keep a fallback |
| **Lottie** | 10-100 KB JSON plus about 46-60 KB of player (unverified figure) | Universal, JS-driven | Skip: another dependency, and free-licence conflicts for third-party files |
| **Rive** | `.riv` is small but the WASM runtime is about 261 KB brotli per [Rive's docs](https://rive.app/docs/runtimes/web/migrating-from-v1-to-v2) | Needs WebAssembly | Skip |
| **GIF / APNG** | 5-20x larger than video | Universal | Never |

**Size target: under 1.5 MB each, aim for under 400 KB.** Use 640x400 or smaller for in-page loops, 8-12 fps is enough for UI recordings, no audio track at all (`-an`), and 3-8 seconds.

## A.3 Markup that works on iOS

Rules from [WebKit's iOS video policy](https://webkit.org/blog/6784/new-video-policies-for-ios/): inline autoplay needs **`muted`, `playsinline` and `autoplay` together** (without `playsinline`, iPhone forces fullscreen). **Low Power Mode blocks autoplay and the page cannot override it** (`play()` rejects with `NotAllowedError`, reported in WebKit bug threads, not an official Apple document). So: always provide a poster, never rely on autoplay for meaning, and treat the video as decoration with a text equivalent.

```tsx
"use client";
import { useEffect, useRef, useState } from "react";

/** Looping UI clip. Poster first; loads when near the viewport; paused for reduced motion or Quiet mode. */
export function Clip({ name, alt, width = 640, height = 400 }: { name: string; alt: string; width?: number; height?: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [calm, setCalm] = useState(false);

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => setCalm(mq.matches || document.documentElement.dataset.mode === "quiet");
    set(); mq.addEventListener("change", set);
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "200px" });
    if (ref.current) io.observe(ref.current);
    return () => { mq.removeEventListener("change", set); io.disconnect(); };
  }, []);

  useEffect(() => { const v = ref.current; if (!v) return; if (near && !calm) v.play().catch(() => {}); else v.pause(); }, [near, calm]);

  return (
    <video ref={ref} width={width} height={height} muted loop playsinline preload="none" poster={`/clips/${name}.jpg`} aria-label={alt} controls={calm}
      style={{ width: "100%", height: "auto", display: "block" }}>
      {near && <source src={`/clips/${name}.webm`} type='video/webm; codecs="vp9"' />}
      {near && <source src={`/clips/${name}.mp4`} type='video/mp4' />}
    </video>
  );
}
```

Why it is built this way: `preload="none"` plus sources added only when near means no video bytes download until needed (the poster is a normal image and costs 10-30 KB); `controls` appears when motion is reduced so the user can choose to play; pausing off-screen saves battery. The `muted` attribute in React is set as a property, which is what iOS checks; if a build ever strips it, set `ref.current.muted = true` in an effect.

## A.4 How Next.js 16 serves them

Put files in `public/clips/` and reference `/clips/name.webm`: they are served as static files, and the [Next.js video guide](https://nextjs.org/docs/app/guides/videos) describes this self-hosted `<video>` approach. Notes: (1) do not use `next/image` for video; (2) the files ship with your repo and deploy, so a handful of 300 KB clips is fine, but do not commit tens of MB; (3) range-request (seeking) support for static files was **not confirmed** by my sources, so test with `curl -I -H "Range: bytes=0-99" https://your-site/clips/x.webm` and expect `206 Partial Content`; (4) video elements are client-side only, so keep `Clip` a client component and give it fixed `width` and `height` to avoid layout shift; (5) cache headers: Vercel serves `public/` with its default CDN caching, so rename a file when you change it.

## A.5 Production commands (ffmpeg)

```powershell
# WebM VP9, no audio, 640 wide, 12 fps, quality-based (lower crf = better, bigger)
ffmpeg -i in.mp4 -an -vf "scale=640:-2,fps=12" -c:v libvpx-vp9 -crf 36 -b:v 0 -row-mt 1 out.webm
# MP4 H.264 fallback; faststart lets playback begin before the whole file arrives
ffmpeg -i in.mp4 -an -vf "scale=640:-2,fps=12" -c:v libx264 -crf 28 -pix_fmt yuv420p -movflags +faststart out.mp4
# poster: a frame at 1.5 s, as JPEG
ffmpeg -ss 1.5 -i in.mp4 -frames:v 1 -vf "scale=640:-2" -q:v 4 out.jpg
```

If a file is over budget: lower `fps`, lower the width, raise `crf` by 2-4, or trim the loop.

## A.6 Five concrete clips

| # | Clip | Length | Video or not | How to make it cheaply |
|---|---|---|---|---|
| 1 | **Hero: dust becomes a coin** (Dusty and the jar) | 4 s loop | **No: already live** as SVG plus lazy 3D. Only record it if you want a README GIF/WebM | Screen-record our own page with OBS, crop to the hero, loop-trim |
| 2 | **Slider and curve explainer** ("drag the size, watch the price move") | 8 s | Yes. This is the one clip that sells the product | Record the Liquidity Lab with the example token (fixture, so it is repeatable), trim, encode with A.5. Real UI, nothing synthetic |
| 3 | **Practice run** (ghost coin flows into the jar, "SIMULATION" label) | 6 s | Yes | Record the real Practice Room; keep the label visible, which is what proves it is not a real transaction |
| 4 | **Empty state: "Nothing to clean"** (Dusty napping) | 3 s loop | **No: CSS/SVG** | Add a `sleep` state to `dusty.ts` (closed eyes, "z" glyphs) and animate with CSS |
| 5 | **Success moment** (stamp, count-up, scraps) | 5 s | **No for the app (CSS already built).** Yes as a share/README clip, only from a real confirmed cleanup | Record after the mainnet proof run, blur the wallet address |

AI video generation: use it **only for abstract atmosphere** (for example drifting dust motes behind the hero), never for anything that depicts the product working, because the hackathon disqualifies mock-ups and fabricated results. Rules: no real people or likenesses (publicity rights; get written consent otherwise), no brand logos or the Solana mark, no AI voice that clones a real person. Free tiers generally exclude commercial use and add watermarks; a watermark-free file is not proof of rights. Vendor terms conflict across secondary sources (Runway and Pika tiers especially), so read the current terms yourself and save a dated copy; see the [HackerNoon checklist](https://hackernoon.com/can-you-use-ai-generated-video-commercially-heres-the-checklist-tool-by-tool) and [LicenseOrg's 2026 guide](https://licenseorg.com/blog/ai-video-licensing-2026) as starting points, not authorities. My recommendation: skip AI video entirely and spend that time on clips 2 and 3.

Cheap tools: OBS or the Windows Game Bar for capture; ffmpeg for encoding; Blender (free, GPL, your renders are yours) only if you want a 3D jar render for a thumbnail; After Effects and Rive are not worth it here.

---

# Part B: the 3-minute submission video

## B.1 What the judges see first

Per [Colosseum's workshop recap](https://blog.colosseum.com/perfecting-your-hackathon-submission/), the pitch video is the most important element and can decide shortlisting; a clear narrative beats polished editing; treat it like a startup pitch and keep the technical demo separate; and a frequent mistake is forgetting to give judges access to videos, docs and repos. Superteam's guidance suggests a short structure of problem, solution, team and traction ([Superteam DE hub](https://superteamde.gitbook.io/superteamde/hackathon-hub/submission-and-pitching)). The hackathon's own judging criteria are: usefulness for newcomers, CoinGecko data driving the product, end-to-end execution, meaningful Solana use, design, and a video of at most 3 minutes.

## B.2 Shot list and pacing (target 2:45, hard limit 3:00)

| Time | On screen | Voice-over purpose | Proves |
|---|---|---|---|
| 0:00-0:15 | **Hook** (B.3) | State the pain and the promise | Usefulness |
| 0:15-0:35 | Home page, paste the example wallet, scan | "Paste any wallet. No signing to look." | Newcomer lens, non-custodial |
| 0:35-1:05 | Token cards appear; open one "Why this verdict?" drawer; show the data source line | "Every verdict has evidence, from CoinGecko pool data." | CoinGecko drives the product |
| 1:05-1:30 | Liquidity Lab: drag the slider, the number and the curve move | "Price depends on size. Here is what $1,000 would really get." | The differentiator |
| 1:30-1:45 | A "We will not guess" card | "When we can't tell, we say so." | Honesty |
| 1:45-2:05 | Practice Room, the dashed ghost coin, the SIMULATION label | "Rehearse first. Nothing is sent." | Safety |
| 2:05-2:35 | Real cleanup on mainnet with the throwaway wallet: confirm (hold-to-confirm), receipt, CONFIRMED stamp, explorer link | "Real transaction. Real receipt. Measured, not estimated." | End-to-end on Solana |
| 2:35-2:50 | Quiet mode toggle, then the validation numbers from `VALIDATION.md` on screen | "Tested on 68 held-out tokens." Use only numbers you can still point to in the file | Rigour |
| 2:50-3:00 | Logo, repo and live URL | One-line close | Runnable from the README |

Gamification gets about 10 seconds (the XP pop in the scan, the badge toast, the field guide), not more: it is not a judging criterion by itself.

Pacing rules: no scene longer than 25 seconds without a visible change; zoom or crop so text is readable on a phone; cut dead time (loading) in the edit; one idea per sentence.

## B.3 The 15-second hook

Do not start with a logo, your name or "Hi, I am". Start with the problem on screen.

> **0:00** (screen: a real wallet with 23 tokens) "This wallet has twenty-three tokens. Which ones can you actually sell?"
> **0:06** (screen: the slider moves, the number drops) "A token shows a price. But sell a hundred dollars, and you may get eighty."
> **0:11** (screen: the Safaigiri logo and the scan) "Safaigiri tells you the truth before you sign anything."

Replace "twenty-three" and the example with the real numbers from your example wallet once you have its fixture. Never state a figure you have not measured.

## B.4 Voice-over for a non-native English speaker

- **Write for the ear:** short sentences (8-12 words), present tense, simple verbs (see, check, sell, keep). Avoid idioms and long compound words. One idea per sentence.
- **Length:** about 125 words per minute leaves room for pauses, so 2:45 is roughly **340 words**.
- **Structure per section:** claim, then proof on screen, then one-line takeaway ("It checks. It shows. It never guesses.").
- **Say numbers slowly and write them out** ("one hundred dollars").
- **Record each section separately** (10-30 seconds), three takes, and keep the best. Read it aloud once for timing before recording; mark stress words.
- **Hinglish tagline** "Paste karo. Bhaav dekho. Safai karo." works as a spoken sign-off once, at the end, and as a captioned line; it is memorable and signals the product's character. Pronounce it slowly, once.
- **Do not use an AI-cloned voice of anyone else.** An AI text-to-speech voice is acceptable if its licence allows commercial use; your own voice is better, because judges notice a real builder.
- **Captions are your safety net:** they make accents irrelevant. Burn in **hard captions** (always visible) for the final export, and also upload an `.srt` for YouTube.

Caption rules: 1-2 lines, at most 42 characters per line, 2-6 seconds on screen, white text with a dark outline or a semi-opaque box, bottom third, clear of UI you are pointing at. Generate a draft transcript with an editor's auto-captions or YouTube's, then **correct every line by hand**, especially terms like "CoinGecko", "Solana", "lamport", "haircut".

## B.5 OBS and recording settings

| Setting | Value |
|---|---|
| Canvas and output resolution | 1920x1080 (scale down with Lanczos if your screen is larger) |
| Frame rate | 30 fps |
| Recording format | MKV (survives a crash), then remux to MP4 via File menu |
| Encoder | Hardware (NVENC/AMF/QuickSync) if available, else x264 |
| Rate control | CQP or CRF 18-20 for editing-quality footage (my recommendation; the sources I found only gave bitrate ranges of roughly 3,000-6,000 kbps for 1080p30) |
| Audio | 48 kHz, mono mic is fine, peak around -12 dB; record the mic as its own track |
| Window | Browser at 1920x1080 or 1600x900 with 125% zoom so text is large; hide bookmarks bar, extensions, notifications; turn on Do Not Disturb |

Source-of-truth checks before recording: use the **throwaway wallet** only; clear the clipboard; make sure no seed phrase, `.env`, API key, full RPC URL with a key, or personal address is ever on screen; blur wallet addresses you do not want public; use the demo-mode scan (fixtures) for the first scenes and a real mainnet run for the cleanup scene.

## B.6 Free editors and their terms

| Editor | Cost and watermark | Notes |
|---|---|---|
| **DaVinci Resolve (free)** | Free, no watermark, exports up to UHD 4K per secondary comparison articles ([example](https://atomisystems.com/screencasting/free-video-editing-software-2026-5-no-watermark-tools-every-creator-should-know/)); Blackmagic's own page is the authority | Steep learning curve; heavier on a laptop; some AI features are paid-only |
| **CapCut (free)** | Sources conflict on free export limits and watermarks (some say 1080p no watermark, one cites CapCut's help page about watermarks or bitrate limits on 4K) | Easiest captions and cuts; check its current terms and export screen before you commit |
| **Clipchamp / Windows** | Free tier is reported as 1080p export | Simple; fine for this job |
| **Shotcut, Kdenlive, OpenShot** | Open source, no watermark (my knowledge; confirm on each project's site) | Reliable if you prefer a simple cut-and-title workflow |

Recommendation: **Shotcut or CapCut for speed, DaVinci Resolve only if you already know it.** Whatever you pick: export a test clip first and check for a watermark, and keep music out unless it is CC0 or properly licensed (YouTube may block or claim copyrighted music).

## B.7 Thumbnail and YouTube checks

Thumbnail: 1280x720, under 2 MB, JPG or PNG; a screenshot of the Lab with the haircut number large plus the words "SELL $100 = GET $80?" (use your real example's numbers); Dusty and the jar in a corner; high contrast; no clutter.

Unlisted-upload checklist:
1. Visibility **Unlisted** (anyone with the link can watch, not searchable); open the link in a **private/incognito window and on your phone** to confirm no login is needed.
2. Wait until HD processing finishes before submitting the link.
3. Length under 3:00 as shown by YouTube.
4. "Not made for kids" selected; comments off is fine; embedding allowed.
5. Captions uploaded and checked; the description starts with the one-line pitch, then the repo URL, the live URL and the data credit ("Data provided by CoinGecko").
6. No secrets visible at any frame (scrub through at 0.25x once).
7. Add the URL to the Earn form and re-open it from there. Colosseum lists missing access to videos and repos as a common mistake, so test every link right before submitting.

## B.8 Winning demo videos: what I can and cannot say

I could not watch any video, so I cannot tell you what a particular winner did in its first 20 seconds, and I will not invent it. What the sources do say: [Colosseum's workshop recap](https://blog.colosseum.com/perfecting-your-hackathon-submission/) and [How to Win a Colosseum Hackathon](https://blog.colosseum.com/how-to-win-a-colosseum-hackathon/) stress a clear problem-to-solution narrative over polish, a separate pitch (why) and demo (how), real evidence of users, and checking that judges can open everything; [Solana Compass's 5 tips](https://solanacompass.com/learn/Superteam/5-pro-tips-to-win-the-solana-hackathon) is a video summary I only saw as a search result.

**30-minute study worksheet (do this yourself):** pick 3 past winners from Colosseum's or Superteam's winners pages. For each, pause at 0:20 and write: (1) what problem was said, in how many words; (2) was a product on screen yet; (3) was there a number; (4) who spoke, and was there a caption; (5) where did the first real product interaction happen. Then adjust B.3 to beat the pattern you saw. Share your notes and I will rewrite the hook around them.
