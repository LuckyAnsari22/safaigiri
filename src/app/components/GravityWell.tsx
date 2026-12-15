"use client";

import type { ExitEstimate } from "@/lib/engine/types";

const CX = 270, CY = 110, HORIZON = 34;
const usd = (n: number) => "$" + (n >= 100 ? Math.round(n).toLocaleString("en-US") : n.toFixed(2));

/** The pool as a gravity well. The ship is your position: the bigger the haircut at this size, the closer it sits to the event horizon.
 *  Radius comes straight from the engine's estimate; nothing is simulated beyond that. */
export function GravityWell({ est, sizeUsd, poolUsd }: { est: ExitEstimate | null; sizeUsd: number; poolUsd: number | null }) {
  const refused = !!est?.refusal;
  const h = est?.haircut ?? null;
  const state = !est ? "wait" : refused ? "in" : h !== null && h < 0.02 ? "free" : h !== null && h < 0.1 ? "drag" : "lost";
  const r = state === "wait" ? 100 : refused ? 24 : 100 - Math.min(1, (h ?? 0) / 0.15) * 62;
  const dur = state === "free" ? 14 : state === "drag" ? 8 : state === "lost" ? 4.5 : 3;
  const label = { wait: "Working it out…", free: "Clean escape", drag: "The pool is dragging you", lost: "Past the point of return", in: "Inside the event horizon" }[state];
  const lost = est && est.exitValueUsd !== null ? Math.max(0, sizeUsd - est.exitValueUsd) : null;
  const share = poolUsd && poolUsd > 0 ? (sizeUsd / poolUsd) * 100 : null;
  return (
    <figure className={`well well-${state}`} aria-label="Gravity well view of your position size against this pool">
      <svg viewBox="0 0 360 220" role="img" aria-label={`${label}. ${lost !== null ? `About ${usd(lost)} of ${usd(sizeUsd)} is lost.` : refused ? "No estimate at this size." : ""}`}>
        <defs>
          <radialGradient id="wellg" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#000" /><stop offset="0.45" stopColor="#06311a" /><stop offset="1" stopColor="#06311a" stopOpacity="0" /></radialGradient>
        </defs>
        {[104, 84, 64, 46].map((rr) => <circle key={rr} className="well-ring" cx={CX} cy={CY} r={rr} />)}
        <circle cx={CX} cy={CY} r={78} fill="url(#wellg)" />
        <circle className="well-horizon" cx={CX} cy={CY} r={HORIZON} />
        <ellipse className="well-disc" cx={CX} cy={CY} rx={58} ry={14} />
        <g>
          <animateTransform attributeName="transform" type="rotate" from={`0 ${CX} ${CY}`} to={`360 ${CX} ${CY}`} dur={`${dur}s`} repeatCount="indefinite" />
          <g style={{ transform: `translateX(${-r}px)`, transition: "transform 0.7s cubic-bezier(0.34,1.56,0.64,1)" }}>
            <path className="well-ship" d={`M${CX - 9} ${CY} l14 -8 l-3 8 l3 8 z`} />
          </g>
        </g>
        <text x="8" y="20" className="well-t">escape</text><text x="8" y="34" className="well-t">velocity</text>
      </svg>
      <figcaption>
        <strong>{label}</strong>
        <span className="mono">{lost !== null ? `${usd(lost)} of ${usd(sizeUsd)} lost to price impact` : refused ? `${usd(sizeUsd)} is too big for this pool to estimate` : ""}{share !== null ? ` · ${share < 0.01 ? "<0.01" : share.toFixed(share < 1 ? 2 : 1)}% of pool depth` : ""}</span>
      </figcaption>
    </figure>
  );
}
