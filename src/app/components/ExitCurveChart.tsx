"use client";

import { scaleLinear, scaleLog } from "d3-scale";
import { area as d3area, line as d3line } from "d3-shape";
import type { CurvePoint } from "@/lib/engine/types";

interface Props {
  points: CurvePoint[];
  markerUsd: number;
  jupiterHaircut?: number | null; // measured, relative to Jupiter's $10 quote
  width?: number;
  height?: number;
}

const usd = (n: number) => (n >= 1000 ? `$${n / 1000}k` : `$${n}`);

/** Price-vs-size curve. X: position size (log). Y: haircut. Hand-drawn SVG so it is light and accessible. */
export function ExitCurveChart({ points, markerUsd, jupiterHaircut, width = 680, height = 280 }: Props) {
  const m = { l: 44, r: 12, t: 12, b: 32 };
  const w = width - m.l - m.r, h = height - m.t - m.b;
  const ok = points.filter((p) => p.est.haircut !== null);
  const maxH = Math.max(0.1, Math.min(1, Math.max(...ok.map((p) => p.est.exitHighUsd !== null ? 1 - p.est.exitLowUsd! / p.sizeUsd : p.est.haircut!), jupiterHaircut ?? 0) * 1.15));
  const x = scaleLog().domain([1, 1e5]).range([0, w]);
  const y = scaleLinear().domain([0, maxH]).range([h, 0]);

  const lineGen = d3line<CurvePoint>().x((p) => x(p.sizeUsd)).y((p) => y(p.est.haircut!));
  const bandGen = d3area<CurvePoint>().x((p) => x(p.sizeUsd))
    .y0((p) => y(1 - p.est.exitHighUsd! / p.sizeUsd)).y1((p) => y(1 - p.est.exitLowUsd! / p.sizeUsd));
  const hasBand = ok.some((p) => p.est.method === "R3_interval");
  const mx = x(Math.min(1e5, Math.max(1, markerUsd)));
  const ticks = [1, 10, 100, 1000, 10000, 100000];
  const yt = [0, 0.05, 0.15, 0.4].filter((t) => t <= maxH);

  return (
    <figure>
      <svg role="img" aria-label="Chart: share of value lost (haircut) when selling positions of different sizes" viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", height: "auto" }}>
        <g transform={`translate(${m.l},${m.t})`}>
          {yt.map((t) => (
            <g key={t}>
              <line x1={0} x2={w} y1={y(t)} y2={y(t)} stroke="var(--rule)" strokeDasharray="4 4" />
              <text x={-6} y={y(t) + 4} textAnchor="end" fontSize={11} fill="var(--muted)" fontFamily="var(--font-num)">{Math.round(t * 100)}%</text>
            </g>
          ))}
          {ticks.map((t) => (
            <text key={t} x={x(t)} y={h + 20} textAnchor="middle" fontSize={11} fill="var(--muted)" fontFamily="var(--font-num)">{usd(t)}</text>
          ))}
          {hasBand && ok.length > 1 && <path d={bandGen(ok.filter((p) => p.est.exitLowUsd !== null)) ?? ""} fill="var(--amber)" opacity={0.18} />}
          {ok.length > 1 && <path className="draw" pathLength={1} d={lineGen(ok) ?? ""} fill="none" stroke="var(--ink)" strokeWidth={2} />}
          {ok.map((p) => <circle key={p.sizeUsd} cx={x(p.sizeUsd)} cy={y(p.est.haircut!)} r={3} fill="var(--ink)" />)}
          {jupiterHaircut !== null && jupiterHaircut !== undefined && (
            <g>
              <circle cx={mx} cy={y(Math.max(0, Math.min(maxH, jupiterHaircut)))} r={6} fill="none" stroke="var(--green)" strokeWidth={2.5} />
              <text x={mx + 10} y={y(Math.max(0, Math.min(maxH, jupiterHaircut))) - 8} fontSize={11} fill="var(--green)" fontFamily="var(--font-num)">Jupiter</text>
            </g>
          )}
          <line x1={mx} x2={mx} y1={0} y2={h} stroke="var(--red)" strokeWidth={1.5} strokeDasharray="2 3" />
          <text x={mx} y={-2} textAnchor="middle" fontSize={11} fill="var(--red)" fontFamily="var(--font-num)">your size</text>
          <line x1={0} x2={w} y1={h} y2={h} stroke="var(--ink)" />
        </g>
      </svg>
      <figcaption className="muted" style={{ fontSize: 13 }}>
        Haircut = share of value lost when selling. Dots are our estimates; sizes we refuse to estimate are left out.
        {hasBand && " The shaded band is the range for concentrated-liquidity pools."}
      </figcaption>
      <table className="sr-only">
        <caption>Estimated haircut by position size</caption>
        <tbody>{points.map((p) => <tr key={p.sizeUsd}><td>${p.sizeUsd}</td><td>{p.est.haircut === null ? p.est.refusalText : `${(p.est.haircut * 100).toFixed(1)}%`}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}
