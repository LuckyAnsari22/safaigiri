// Dusty: a tiny dust creature who explores forgotten token accounts. Original artwork, drawn as SVG strings so the
// React component and the static files in public/assets/mascot come from one source. It guides and explains;
// it never nudges the user to sell or burn anything.
import type { DustyState } from "../scene";

const INK = "#20201D", FUZZ = "#D9CDB6", FUZZ2 = "#C4B596", RUST = "#B75B3D", AMBER = "#D99C43", BLUE = "#557D98";

/** A round body with a soft scalloped "fuzzy" edge, generated rather than hand-typed. */
function fuzzPath(cx: number, cy: number, r: number, n: number, amp: number): string {
  const pt = (a: number, rad: number) => `${(cx + rad * Math.cos(a)).toFixed(1)} ${(cy + rad * Math.sin(a)).toFixed(1)}`;
  let d = `M${pt(0, r)}`;
  for (let i = 0; i < n; i++) {
    const a0 = (2 * Math.PI * i) / n, a1 = (2 * Math.PI * (i + 1)) / n;
    d += ` Q${pt((a0 + a1) / 2, r + amp)} ${pt(a1, r)}`;
  }
  return d + " Z";
}
const BODY = fuzzPath(60, 66, 33, 14, 7);

const eye = (cx: number, cy: number, r: number, px = 0, py = 0) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="2.2"/><circle cx="${cx + px}" cy="${cy + py}" r="${r * 0.48}" fill="${INK}"/>`;

const lens = (cx: number, cy: number, r: number, hx: number, hy: number) =>
  `<line x1="${cx + r * 0.7}" y1="${cy + r * 0.7}" x2="${hx}" y2="${hy}" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
   <circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" fill-opacity="0.45" stroke="${INK}" stroke-width="2.6"/>
   <path d="M${cx - r * 0.5} ${cy - r * 0.2} Q${cx - r * 0.3} ${cy - r * 0.6} ${cx + r * 0.1} ${cy - r * 0.6}" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`;

const states: Record<DustyState, { face: string; extras: string; arms: string }> = {
  idle: {
    face: `<g class="dusty-eyes">${eye(48, 62, 5.5)}${eye(72, 62, 5.5)}</g><path d="M54 75 Q60 80 66 75" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    arms: `<path d="M27 70 Q19 74 18 82" /><path d="M93 70 Q100 72 100 78" />`,
    extras: lens(100, 70, 9, 96, 90),
  },
  discovery: {
    face: `<g class="dusty-eyes">${eye(48, 61, 7, 2, -2)}${eye(72, 61, 7, 2, -2)}</g><ellipse cx="60" cy="77" rx="4" ry="5" fill="${INK}"/>
           <path d="M96 18 V30 M96 36 V38" stroke="${RUST}" stroke-width="3.5" stroke-linecap="round"/>`,
    arms: `<path d="M27 70 Q17 66 16 58" /><path d="M93 68 Q102 58 102 48" />`,
    extras: lens(104, 38, 9, 99, 56),
  },
  thinking: {
    face: `<g class="dusty-eyes">${eye(48, 62, 5.5, -2, -2)}</g><circle cx="73" cy="62" r="3" fill="${INK}"/><path d="M55 77 H65" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
           <circle cx="100" cy="22" r="2.4" fill="${AMBER}"/><circle cx="107" cy="15" r="3.2" fill="${AMBER}"/><circle cx="116" cy="8" r="4" fill="${AMBER}"/>`,
    arms: `<path d="M27 70 Q19 74 18 82" /><path d="M93 70 Q90 78 84 82" />`,
    extras: lens(73, 62, 11, 88, 86),
  },
  success: {
    face: `<g class="dusty-eyes"><path d="M41 63 Q48 54 55 63" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M65 63 Q72 54 79 63" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/></g>
           <path d="M50 72 Q60 86 70 72 Z" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
           <path d="M10 28 V38 M5 33 H15" stroke="${AMBER}" stroke-width="3" stroke-linecap="round"/><path d="M110 44 V52 M106 48 H114" stroke="${RUST}" stroke-width="3" stroke-linecap="round"/><path d="M104 14 l5 5 m0 -5 l-5 5" stroke="${AMBER}" stroke-width="2.5" stroke-linecap="round"/>`,
    arms: `<path d="M27 66 Q14 58 12 44" /><path d="M93 66 Q106 58 108 44" />`,
    extras: "",
  },
  warning: {
    face: `<g class="dusty-eyes">${eye(48, 63, 5.5, 0, 1.5)}${eye(72, 63, 5.5, 0, 1.5)}</g>
           <path d="M40 52 L55 57" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><path d="M80 52 L65 57" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
           <path d="M52 79 Q56 74 60 79 T68 79" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
           <path d="M90 40 Q94 46 90 50 Q86 46 90 40 Z" fill="${BLUE}" stroke="${INK}" stroke-width="1.6"/>`,
    arms: `<path d="M27 70 Q19 66 20 58" /><path d="M93 70 Q100 74 98 82" />`,
    extras: lens(100, 90, 8, 96, 104),
  },
};

export function dustySvg(state: DustyState = "idle", opts: { standalone?: boolean; title?: string } = {}): string {
  const s = states[state];
  const ns = opts.standalone ? ' xmlns="http://www.w3.org/2000/svg"' : "";
  const dim = state === "warning" ? 0.4 : 1;
  return `<svg${ns} viewBox="-4 -4 128 124" width="128" height="124" role="img" aria-label="${opts.title ?? `Dusty the dust explorer, ${state}`}">
  <ellipse cx="60" cy="110" rx="30" ry="4" fill="${INK}" opacity="0.12"/>
  <g class="dusty-body">
    <rect x="17" y="58" width="16" height="28" rx="5" fill="${RUST}" stroke="${INK}" stroke-width="2.4"/>
    <g fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round">${s.arms}</g>
    <ellipse cx="47" cy="103" rx="8" ry="4.5" fill="${FUZZ2}" stroke="${INK}" stroke-width="2.4"/><ellipse cx="73" cy="103" rx="8" ry="4.5" fill="${FUZZ2}" stroke="${INK}" stroke-width="2.4"/>
    <path d="${BODY}" fill="${FUZZ}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M38 80 Q44 86 52 85" stroke="${FUZZ2}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.8"/>
    <path d="M44 38 Q60 30 76 38" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M52 34 L60 -2 L68 34 Z" fill="${AMBER}" opacity="${0.22 * dim}"/>
    <circle cx="60" cy="33" r="5.5" fill="${AMBER}" opacity="${dim}" stroke="${INK}" stroke-width="2.2"/>
    ${s.face}
    ${s.extras}
  </g>
</svg>`;
}
