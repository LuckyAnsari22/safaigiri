// The Safaigiri mark: a receipt edge whose price curve rises. Original artwork, drawn as SVG strings.
const INK = "#20201D", PAPER = "#FFFDF7", RUST = "#B75B3D", AMBER = "#D99C43";

/** Animated by CSS classes when used in the app (print-in, curve draw, dot pop). */
export function markSvg(opts: { standalone?: boolean } = {}): string {
  const ns = opts.standalone ? ' xmlns="http://www.w3.org/2000/svg"' : "";
  return `<svg${ns} viewBox="0 0 48 48" width="48" height="48" role="img" aria-label="Safaigiri">
  <path class="mark-body" d="M8 4 H40 V42 L36 45 L32 42 L28 45 L24 42 L20 45 L16 42 L12 45 L8 42 Z" fill="${PAPER}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <path class="mark-curve" pathLength="1" d="M13 32 C19 32 21 30 25 25 S33 14 36 12" fill="none" stroke="${RUST}" stroke-width="3" stroke-linecap="round"/>
  <circle class="mark-dot" cx="25" cy="25" r="3" fill="${AMBER}" stroke="${INK}" stroke-width="2"/>
</svg>`;
}

export function wordmarkSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 56" width="250" height="56" role="img" aria-label="Safaigiri">
  <g transform="translate(2 4) scale(0.95)">${markSvg().replace(/<svg[^>]*>|<\/svg>/g, "")}</g>
  <text x="58" y="37" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="28" font-weight="700" letter-spacing="-1" fill="${INK}">safai<tspan fill="${RUST}">giri</tspan></text>
</svg>`;
}
