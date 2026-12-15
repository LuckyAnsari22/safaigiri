"use client";

import { useMemo } from "react";
import type { ExitEstimate, PoolInfo } from "@/lib/engine/types";

const W = 240; // one beat's width in px; the track is 8 beats wide and slides one beat per period

function beat(amp: number, jag: number) {
  // flat, P bump, Q dip, R spike, S dip, back to the line, T bump, flat. Every step pair nets to zero so the trace never drifts.
  const r = amp + jag;
  return `l30 0 l8 -6 l8 6 l14 0 l5 8 l7 -${r + 8} l7 ${r + 18} l5 -10 l22 0 l10 -9 l10 9 l${W - 126} 0`;
}

/** An EKG drawn from aggregate pool data: trades per hour set the rate, pool depth sets whether there is a pulse at all.
 *  It is an honest picture of 24h totals, not a live tick feed. */
export function Heartbeat({ pools, est }: { pools: PoolInfo[]; est: ExitEstimate | null }) {
  const reserve = pools.reduce((s, p) => s + (p.reserveUsd ?? 0), 0);
  const tx = pools.reduce((s, p) => s + (p.tx24h ?? 0), 0);
  const perHour = tx / 24;
  const dead = reserve < 2000 || tx === 0;
  const strained = !dead && !!est && (!!est.refusal || (est.haircut ?? 0) >= 0.05);
  const bpm = Math.round(Math.min(150, Math.max(35, 35 + 28 * Math.log10(1 + perHour))));
  const d = useMemo(() => {
    let p = "M0 50";
    for (let i = 0; i < 8; i++) p += beat(strained ? 18 + ((i * 37) % 26) : 30, strained ? ((i * 53) % 17) - 8 : 0);
    return p;
  }, [strained]);
  const state = dead ? "dead" : strained ? "strained" : "ok";
  const word = { dead: "DOA: no pulse", strained: "Arrhythmia: the pool strains at this size", ok: "Steady pulse" }[state];
  return (
    <figure className={`ekg ekg-${state}`} aria-label="Liquidity heartbeat">
      <div className="ekg-screen" aria-hidden>
        {dead ? <svg viewBox={`0 0 ${W * 2} 100`} preserveAspectRatio="none"><path className="ekg-line" d={`M0 50 H${W * 2}`} /></svg>
          : <svg className="ekg-track" viewBox={`0 0 ${W * 8} 100`} preserveAspectRatio="none" style={{ animationDuration: `${(60 / bpm).toFixed(2)}s` }}><path className="ekg-line" d={d} /></svg>}
        <span className="ekg-bpm mono">{dead ? "-- /min" : `${bpm}/min`}</span>
      </div>
      <figcaption><strong>{word}</strong><span className="mono">{Math.round(tx).toLocaleString("en-US")} trades in 24h · ${Math.round(reserve).toLocaleString("en-US")} in pools · drawn from daily totals, not live ticks</span></figcaption>
    </figure>
  );
}
