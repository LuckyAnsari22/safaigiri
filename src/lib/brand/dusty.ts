// Dusty: a soft cream bear who explores forgotten token accounts. Original artwork, drawn as SVG strings so the
// React component and the static files in public/assets/mascot come from one source. Redrawn 14 Dec 2026 to match the
// character in the scene videos (cream clay-like bear, small ears, dot eyes, tiny smile). It guides and explains;
// it never nudges the user to sell or burn anything. No outlines: clay look made of flat shapes and soft shading.
import type { DustyState } from "../scene";

const CREAM = "#f1e5c8", SHADE = "#dfcca4", EAR = "#e6c7a0", FACE = "#3a2a22", BLUSH = "#f0a99a";
const LENS = "#1f5a43", MINT = "#7be0b0", AMBER = "#e9b54a", SKY = "#7fc4e8";

const eye = (cx: number, cy: number, r = 3.4, px = 0, py = 0) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${FACE}"/><circle cx="${cx + px - r * 0.3}" cy="${cy + py - r * 0.35}" r="${r * 0.3}" fill="#fff" opacity="0.9"/>`;

const lens = (cx: number, cy: number, r: number, hx: number, hy: number) =>
  `<line x1="${cx + r * 0.7}" y1="${cy + r * 0.7}" x2="${hx}" y2="${hy}" stroke="${LENS}" stroke-width="3.6" stroke-linecap="round"/>
   <circle cx="${cx}" cy="${cy}" r="${r}" fill="#dff5ea" fill-opacity="0.7" stroke="${LENS}" stroke-width="3"/>
   <path d="M${cx - r * 0.5} ${cy - r * 0.15} Q${cx - r * 0.3} ${cy - r * 0.6} ${cx + r * 0.1} ${cy - r * 0.6}" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`;

const arm = (x: number, y: number, rot: number) =>
  `<ellipse cx="${x}" cy="${y}" rx="8" ry="14" transform="rotate(${rot} ${x} ${y})" fill="${CREAM}"/>`;

const smile = `<path d="M53 65 Q60 71 67 65" stroke="${FACE}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;

const states: Record<DustyState, { face: string; arms: string; extras: string }> = {
  idle: {
    face: `<g class="dusty-eyes">${eye(47, 54)}${eye(73, 54)}</g>${smile}`,
    arms: `${arm(27, 76, 14)}${arm(93, 76, -14)}`,
    extras: "",
  },
  discovery: {
    face: `<g class="dusty-eyes">${eye(47, 53, 4.3, 1, -1)}${eye(73, 53, 4.3, 1, -1)}</g><ellipse cx="60" cy="67" rx="4" ry="5" fill="${FACE}"/>
           <path d="M98 14 V24 M98 29 V31" stroke="${AMBER}" stroke-width="3.4" stroke-linecap="round"/>`,
    arms: `${arm(27, 76, 14)}${arm(96, 60, -40)}`,
    extras: lens(104, 42, 9, 99, 58),
  },
  thinking: {
    face: `<g class="dusty-eyes">${eye(47, 54, 3.4, -1, -1)}</g><path d="M68 54 H78" stroke="${FACE}" stroke-width="2.8" stroke-linecap="round"/>
           <path d="M55 67 H65" stroke="${FACE}" stroke-width="2.6" stroke-linecap="round"/>
           <circle cx="100" cy="22" r="2.4" fill="${AMBER}"/><circle cx="107" cy="15" r="3.2" fill="${AMBER}"/><circle cx="116" cy="7" r="4" fill="${AMBER}"/>`,
    arms: `${arm(27, 76, 14)}${arm(86, 74, -50)}`,
    extras: lens(88, 84, 9, 96, 98),
  },
  success: {
    face: `<g class="dusty-eyes"><path d="M41 55 Q47 48 53 55" stroke="${FACE}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M67 55 Q73 48 79 55" stroke="${FACE}" stroke-width="3" fill="none" stroke-linecap="round"/></g>
           <path d="M51 63 Q60 77 69 63 Z" fill="${FACE}" stroke="${FACE}" stroke-width="2" stroke-linejoin="round"/><path d="M56 70 Q60 73 64 70" stroke="${BLUSH}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
           <path d="M10 28 V38 M5 33 H15" stroke="${AMBER}" stroke-width="3" stroke-linecap="round"/><path d="M110 40 V48 M106 44 H114" stroke="${MINT}" stroke-width="3" stroke-linecap="round"/>`,
    arms: `${arm(22, 56, -28)}${arm(98, 56, 28)}`,
    extras: "",
  },
  warning: {
    face: `<g class="dusty-eyes">${eye(47, 56, 3.4, 0, 1)}${eye(73, 56, 3.4, 0, 1)}</g>
           <path d="M40 51 L54 46" stroke="${FACE}" stroke-width="2.6" stroke-linecap="round"/><path d="M80 51 L66 46" stroke="${FACE}" stroke-width="2.6" stroke-linecap="round"/>
           <path d="M53 69 Q56.5 65 60 69 T67 69" stroke="${FACE}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
           <path d="M90 36 Q94 43 90 47 Q86 43 90 36 Z" fill="${SKY}"/>`,
    arms: `${arm(26, 78, 10)}${arm(94, 78, -10)}`,
    extras: lens(102, 92, 8, 97, 105),
  },
};

export function dustySvg(state: DustyState = "idle", opts: { standalone?: boolean; title?: string } = {}): string {
  const s = states[state];
  const ns = opts.standalone ? ' xmlns="http://www.w3.org/2000/svg"' : "";
  return `<svg${ns} viewBox="-4 -4 128 124" width="128" height="124" role="img" aria-label="${opts.title ?? `Dusty the dust explorer, ${state}`}">
  <ellipse cx="60" cy="111" rx="32" ry="4.5" fill="#06231a" opacity="0.25"/>
  <g class="dusty-body">
    <circle cx="36" cy="27" r="12" fill="${CREAM}"/><circle cx="36" cy="28" r="6" fill="${EAR}"/>
    <circle cx="84" cy="27" r="12" fill="${CREAM}"/><circle cx="84" cy="28" r="6" fill="${EAR}"/>
    <ellipse cx="46" cy="104" rx="10" ry="6.5" fill="${SHADE}"/><ellipse cx="74" cy="104" rx="10" ry="6.5" fill="${SHADE}"/>
    ${s.arms}
    <path d="M60 20 C84 20 95 37 94 55 C102 69 101 92 89 102 C78 108 42 108 31 102 C19 92 18 69 26 55 C25 37 36 20 60 20 Z" fill="${CREAM}"/>
    <path d="M31 102 C42 108 78 108 89 102 C95 97 98 90 99 82 C92 96 78 102 60 102 C42 102 28 96 21 82 C22 90 25 97 31 102 Z" fill="${SHADE}" opacity="0.7"/>
    <path d="M36 36 C41 27 52 24 60 24" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.28"/>
    <ellipse cx="60" cy="86" rx="17" ry="13" fill="#f7eed7" opacity="0.7"/>
    <circle cx="38" cy="63" r="4.5" fill="${BLUSH}" opacity="0.5"/><circle cx="82" cy="63" r="4.5" fill="${BLUSH}" opacity="0.5"/>
    ${s.face}
    ${s.extras}
  </g>
</svg>`;
}
