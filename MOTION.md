# Safaigiri motion design system

Principle: motion explains cause and effect. It never decorates a money number, never delays an action, and never carries information that is not also written in text.

## 1. Tokens (in `src/app/globals.css` as CSS custom properties)

| Token | Value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Things entering or settling (default) |
| `--ease-in` | `cubic-bezier(0.64, 0, 0.78, 0)` | Things leaving |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Things moving between two places |
| `--ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | A small overshoot: stamps, badges, Dusty hops. Never on money numbers |
| `--ease-linear` | `linear` | Progress fills, shimmer, the hold ring |
| `--dur-instant` | 80 ms | Press feedback |
| `--dur-fast` | 150 ms | Hover, focus, small fades, page crossfade |
| `--dur-base` | 250 ms | Cards, drawers, most UI |
| `--dur-slow` | 400 ms | Stamps, shared-element morph |
| `--dur-hero` | 700 ms | Landing and receipt reveals (once per visit) |
| `--dur-count` | 900 ms | The one number count-up |
| `--stagger` | 45 ms | Per-item delay in lists (cap at 8 items) |

Under `prefers-reduced-motion: reduce` every `--dur-*` token becomes `0.01ms` (animations jump to their end state), and the `--stagger` becomes 0. This is one rule, so any animation built from tokens is automatically safe. Decorative loops (float, bob, shimmer, scraps) are additionally wrapped in `@media (prefers-reduced-motion: no-preference)` and gated on Game mode.

Animate only `transform` and `opacity` (plus `clip-path` and `stroke-dashoffset`). Never animate layout properties (`width`, `top`, `margin`).

## 2. Library comparison (Next.js 16.5 and React 19.3)

| Option | Size added | Learning curve | Browser support | SSR notes | Verdict |
|---|---|---|---|---|---|
| **CSS only** (transitions, keyframes, `@starting-style`) | 0 KB | Low | Universal | No issues; no hydration risk | **Use for everything simple** |
| **View Transitions** via React `<ViewTransition>` | 0 KB (ships in React 19.3, which this project uses) | Medium | Chromium 125+, recent Safari and Firefox; without support the page works and just does not animate | Works in the App Router with no config. Triggered by `<Link>`, `router.push`, Suspense and `useTransition`, not plain `setState`. The Next.js guide still labels the area as subject to change | **Use for page and shared-element transitions** |
| **Motion** (framer-motion successor) | About 4.6 KB with `LazyMotion` and `m` components (official), about 34 KB for the full `motion` component (third-party figure); `useAnimate` mini is 3.3 KB (official) | Medium | Modern browsers | Client components only; must be imported in `"use client"` files | Only if you need gestures, drag or layout animation. We do not |
| **GSAP** | Core is roughly 25-30 KB gzipped (my estimate, not verified in this session); plugins add more | Medium-high | Universal | Client only; needs `useGSAP` cleanup in React | Licence is no longer an issue (below), but it solves problems we do not have |
| **Lottie** (`lottie-web`) | Roughly 45-60 KB gzipped (one unverified third-party measurement said about 46 KB for the light build) plus each JSON | Low to run, high to author (needs After Effects) | Universal | Client only; JSON can be large | Skip. Each file has its own licence, and LottieFiles' free licence conflicts with MIT bundling |
| **Rive** | WASM runtime about 261 KB brotli according to Rive's migration guide; `canvas-lite` is smaller | High (own editor and state machines) | Needs WebAssembly | Client only; the `.riv` file is a separate asset | Skip. Heavy for a mascot that is already SVG |

**GSAP licence.** Since Webflow's acquisition, GSAP including the formerly paid plugins (SplitText, MorphSVG and so on) is free for commercial use under the "Standard No Charge" licence, effective 30 April 2025. The restriction: you may not use it in a product that lets people build visual animations without code in competition with Webflow. Webflow can change the licence terms by posting new ones, so re-read it before relying on it. Sources: [Webflow announcement](https://webflow.com/blog/gsap-becomes-free), [GSAP standard licence](https://gsap.com/community/standard-license/).

**Other sources:** [Motion bundle-size guide](https://motion.dev/docs/react-reduce-bundle-size), [Next.js view transitions guide](https://nextjs.org/docs/app/guides/view-transitions), [Rive runtime sizes](https://rive.app/docs/runtimes/runtime-sizes), [Rive WASM migration note](https://rive.app/docs/runtimes/web/migrating-from-v1-to-v2). I could not confirm exact gzip sizes for GSAP, Lottie or Rive from first-party pages, so measure with a real build before quoting them.

### Recommendation: the smallest set

**CSS plus React `<ViewTransition>` plus three tiny hooks written by hand (count-up, hold-ring, in-view). Add nothing to `package.json`.** That costs 0 KB of new JavaScript, has no licence questions, and every pattern below is already compatible with reduced motion. Reach for Motion (`LazyMotion`) only if you later add drag-to-sort on the Decision Board.

## 3. Every place that animates

All durations use tokens. "RM" = the reduced-motion alternative (also the Quiet mode behaviour unless noted).

| # | Place | What it communicates | Animation | Duration, easing | RM alternative |
|---|---|---|---|---|---|
| 1 | Landing hero (Dusty and jar) | "Something friendly lives here" | Dusty bobs and blinks; jar fades in; 3D jar renders on demand | bob 3.4 s loop (Game mode only), fade `--dur-hero` `--ease-out` | Static SVG, no loop |
| 2 | Address input | The field is ready; format is being checked | Focus ring grows 2 to 3 px; invalid shakes once horizontally by 4 px | `--dur-fast`; shake 250 ms | Colour change plus text error, no shake |
| 3 | Scan progress | Work is happening and in which step | Step label swaps with a short fade; skeleton cards shimmer | label `--dur-fast`; shimmer 1.4 s linear loop | Static tint skeleton, label changes without fade |
| 4 | Verdict cards entering | Results have arrived, in order of importance | Slide up 8 px and fade, staggered | `--dur-base` `--ease-out`, `--stagger` x min(i, 8) | Appear at once |
| 5 | Grouped headers | Where one verdict group ends and the next begins | Rule line draws left to right | `--dur-slow` `--ease-out` | Line visible immediately |
| 6 | Evidence drawer | "Why" is a detail of this card, not a new page | Height and opacity open (`details` with `interpolate-size`/grid-rows trick) | `--dur-base` `--ease-out` | Opens instantly |
| 7 | Slider and number change | Cause and effect: size drives price | Number updates immediately with no tween; the haircut meter needle moves; the figure gets a 120 ms colour pulse | needle `--dur-fast` `--ease-out` | Needle jumps; no pulse. Never tween money digits while dragging |
| 8 | Curve drawing | The curve is the whole picture of price impact | Path draws once on first view, then updates in place | `--dur-slow` `--ease-in-out` | Fully drawn |
| 9 | Haircut meter needle | How bad the loss is, at a glance | Needle slides to value | `--dur-fast` `--ease-out` | Jumps; the number and word ("Easy to sell") carry the meaning |
| 10 | "We will not guess" card | A deliberate refusal, not an error | Stamp thuds in (scale 1.5 to 1, 3 degrees rotate); no red flashing | 250 ms `--ease-spring`, once | Stamp present at rest |
| 11 | Practice run steps | A rehearsal, with each step explained | Steps check off one by one with a small tick draw; dashed ghost coin fades into the jar | tick `--dur-base`; ghost 1.5 s | All steps shown complete; "SIMULATION" label stays |
| 12 | Hold-to-confirm | You are deliberately committing to a permanent action | Ring fills while held; release drains it quickly | 1.2 s linear fill (this is the hold time, not decoration); drain `--dur-fast` | Same timing is functional, so ring becomes a text counter "Holding 60%" plus the checkbox alternative |
| 13 | Signing | The wallet is waiting for you, not us | Calm spinner (1 s rotation) and the text "Waiting for your wallet" | 1 s linear loop | Static "Waiting for your wallet…" with animated dots removed |
| 14 | Receipt | Printed from confirmed data | Clip-path print-down reveal | `--dur-hero` steps(14) | Appears at once |
| 15 | Success | Confirmed on chain | Stamp, one count-up of the measured SOL, paper scraps, jar glow once | stamp `--dur-slow`; count `--dur-count`; scraps 0.9 s | Stamp at rest, final number, no scraps, no glow pulse |
| 16 | Errors | Something needs attention, calmly | Message fades in and the field border changes colour; Dusty adopts the worried pose (static) | `--dur-fast` | Same, with no fade |
| 17 | Page transitions | You moved to another place, same app | Crossfade (default) and a shared-element morph from a list card to the token page | crossfade `--dur-fast`; morph `--dur-slow` `--ease-in-out` | Animation duration 0.01 ms: instant swap |
| 18 | XP pop and badge toast | Small acknowledgement of a learning step | +N rises and fades; toast slides in 12 px | 1.3 s and `--dur-base` | Toast appears without slide; XP pop hidden (the number still updates) |

## 4. Copy-paste patterns

### 4.1 Number count-up

```tsx
"use client";
import { useEffect, useState } from "react";

/** Counts from 0 to `value` once. Instant when `instant` or reduced motion. Screen readers get the final value only. */
export function CountUp({ value, decimals = 5, ms = 900, instant = false }: { value: number; decimals?: number; ms?: number; instant?: boolean }) {
  const [v, setV] = useState(value);
  useEffect(() => {
    if (instant || matchMedia("(prefers-reduced-motion: reduce)").matches) { setV(value); return; }
    let raf = 0; const t0 = performance.now();
    const tick = (t: number) => { const f = Math.min(1, (t - t0) / ms); setV(value * (1 - (1 - f) ** 3)); if (f < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms, instant]);
  return <span aria-label={`${value.toFixed(decimals)}`}>{v.toFixed(decimals)}</span>;
}
```

This is the version already in `src/app/components/CountUp.tsx` (plus the `ms` prop). Rules: count up only a number that is already final and measured, use tabular figures (`font-variant-numeric: tabular-nums`) so digits do not jitter, and never put the count in an `aria-live` region.

### 4.2 Staggered list entry

```css
.enter { opacity: 0; transform: translateY(8px); animation: enter var(--dur-base) var(--ease-out) both; animation-delay: calc(min(var(--i), 8) * var(--stagger)); }
@keyframes enter { to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .enter { opacity: 1; transform: none; animation: none; } }
```

```tsx
{rows.map((r, i) => <li key={r.id} className="enter" style={{ ["--i" as string]: i }}>…</li>)}
```

The cap (`min(var(--i), 8)`) keeps a 60-token wallet from taking three seconds to appear.

### 4.3 SVG path draw

```tsx
<svg viewBox="0 0 200 80" aria-hidden="true">
  <path className="draw" pathLength={1} d="M0 70 C60 70 80 20 200 10" fill="none" stroke="currentColor" strokeWidth="3" />
</svg>
```

```css
.draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: draw var(--dur-slow) var(--ease-in-out) forwards; }
@keyframes draw { to { stroke-dashoffset: 0; } }
@media (prefers-reduced-motion: reduce) { .draw { stroke-dashoffset: 0; animation: none; } }
```

`pathLength={1}` normalises any path to length 1, so no JavaScript measuring is needed. To redraw on data change, give the SVG a `key` that changes only when the token changes, not on every slider tick.

### 4.4 Shared-element transition (scan list to token page)

No config or package is needed with React 19.3 (installed) and Next 16.5.

```tsx
// scan list card (client or server component)
import { ViewTransition } from "react";
import Link from "next/link";
<Link href={`/token/${mint}`}>
  <ViewTransition name={`token-${mint}`} share="morph" default="none">
    <strong>{symbol}</strong>
  </ViewTransition>
</Link>

// app/token/[mint]/page.tsx header (rendered by the server from the mint param, NOT after a client fetch)
<ViewTransition name={`token-${mint}`} share="morph" default="none">
  <h1>{symbol ?? short(mint)}</h1>
</ViewTransition>
```

```css
::view-transition-group(.morph) { animation-duration: var(--dur-slow); animation-timing-function: var(--ease-in-out); }
@media (prefers-reduced-motion: reduce) { ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation-duration: 0.01ms !important; } }
```

Gotchas: the pair only forms if the destination renders in the same commit as the navigation. Our token page loads its data in the browser, so name an element that the page can render immediately (the mint and symbol shell) and not the data-dependent block. `default="none"` is required alongside `share`, otherwise the pair silently stops morphing. Browser back and forward do not animate. Using the full address as the name is fine because names only live in the DOM; never put an address in a name that you log or send anywhere.

### 4.5 Hold-to-confirm ring

```tsx
"use client";
import { useRef, useState } from "react";

export function HoldRing({ onConfirm, ms = 1200, label = "Hold to confirm" }: { onConfirm: () => void; ms?: number; label?: string }) {
  const [p, setP] = useState(0);
  const raf = useRef(0), t0 = useRef(0);
  const stop = (reset: boolean) => { cancelAnimationFrame(raf.current); if (reset) setP(0); };
  const start = () => {
    t0.current = performance.now();
    const tick = (t: number) => { const f = Math.min(1, (t - t0.current) / ms); setP(f); if (f >= 1) { stop(false); onConfirm(); } else raf.current = requestAnimationFrame(tick); };
    raf.current = requestAnimationFrame(tick);
  };
  const R = 18, C = 2 * Math.PI * R;
  return (
    <button type="button" className="hold" aria-label={`${label}. Or use the checkbox and button instead.`}
      onPointerDown={start} onPointerUp={() => stop(true)} onPointerLeave={() => stop(true)} onPointerCancel={() => stop(true)}
      onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) start(); }}
      onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") stop(true); }} onBlur={() => stop(true)}>
      <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
        <circle cx="22" cy="22" r={R} fill="none" stroke="var(--rule)" strokeWidth="4" />
        <circle cx="22" cy="22" r={R} fill="none" stroke="var(--rust)" strokeWidth="4" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C * (1 - p)} transform="rotate(-90 22 22)" />
      </svg>
      <span className="mono">{p > 0 && p < 1 ? `Holding ${Math.round(p * 100)}%` : label}</span>
    </button>
  );
}
```

The hold time is a safety feature, so it is **not** shortened by reduced motion; only the ring's decoration is (the text counter always shows). It must always be paired with a non-timed alternative (checkbox plus button), which `cleanup.tsx` already does. Releasing early cancels and resets; it must not confirm.

### 4.6 Skeleton shimmer

```css
.skeleton { position: relative; overflow: hidden; background: #ece6d6; border-radius: 4px; min-height: 1em; }
.skeleton::after { content: ""; position: absolute; inset: 0; transform: translateX(-100%); background: linear-gradient(90deg, transparent, rgba(255,253,247,0.7), transparent); animation: shimmer 1.4s var(--ease-linear) infinite; }
@keyframes shimmer { to { transform: translateX(100%); } }
@media (prefers-reduced-motion: reduce) { .skeleton::after { animation: none; } }
```

```tsx
<div className="skeleton" role="status" aria-label="Loading"><span className="sr-only">Reading pools and prices…</span></div>
```

Use `transform`, not `background-position`, so the shimmer runs on the compositor. A shimmer is a loading signal, so keep it subtle (the highlight is 70% paper white on a paper background).

## 5. Accessibility rules

Standards referenced: WCAG 2.2 [2.3.1 Three Flashes or Below Threshold](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html), [2.2.2 Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html), [2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html).

**Vestibular safety**
1. Respect `prefers-reduced-motion` with a single token rule plus explicit `no-preference` wrappers for loops. Also respect the in-app Quiet mode, which is a separate switch.
2. No parallax, no full-screen motion, no zoom or scale changes over about 1.5x, no spinning, no scroll-jacking. The 3D jar rotates a few degrees once and stops.
3. Nothing loops forever except the loading indicator and decorative loops that are Game-mode only. Any auto-moving content that lasts over 5 seconds needs a pause control (2.2.2): the Quiet switch is ours.
4. Camera and parallax movement follows the pointer only with `(pointer: fine)` and motion allowed.

**Flashing**
5. Nothing flashes more than 3 times in any second. Our rule is stricter: no flashing at all, and no colour pulse faster than 1 per second. The jar's glow pulses once, slowly; the stamp lands once.
6. No large-area high-contrast colour swaps (for example full-width red to green).

**Focus and screen readers**
7. Never move focus because an animation finished. Move focus only in response to a user action (for example, to the receipt heading after confirming, with `tabIndex={-1}` and `focus({ preventScroll: true })`).
8. Never block input during an animation: no `pointer-events: none` overlays on controls, and a keypress during an animation must act immediately.
9. Content must be in the DOM and readable before and after the animation (no `display: none` until the end), and the final state must not depend on the animation event firing. Always set the end state in CSS (`animation-fill-mode: both`).
10. Announce results, not frames: one `aria-live="polite"` line for "Cleanup confirmed, net +0.00408 SOL (measured)". Never put a counting number in a live region.
11. Animated state must also be stated in text: the jar's ghost coin has the label "SIMULATION · NOTHING WAS SENT", and the confirmed state has "CONFIRMED ON CHAIN". Colour and motion are never the only signal.
12. Keep the visible focus ring unanimated or faster than `--dur-fast`, and never remove it.

**Performance as accessibility**
13. Animate `transform` and `opacity` only; keep long tasks under 50 ms; the 3D scene renders on demand and pauses when off-screen or the tab is hidden.
14. Test: toggle OS reduced motion, toggle Quiet mode, tab through the page with the keyboard while animations run, and test at 200% zoom.
