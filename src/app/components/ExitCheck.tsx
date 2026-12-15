"use client";

import { Attribution } from "./Attribution";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ExitPayload } from "@/lib/exitservice";
import type { ExitEstimate } from "@/lib/engine/types";
import { ExitCurveChart } from "./ExitCurveChart";
import { HaircutMeter } from "./HaircutMeter";
import { GravityWell } from "./GravityWell";
import { Heartbeat } from "./Heartbeat";
import { ExitSkeleton } from "./Skeleton";
import { Dusty } from "./brand/Brand";
import { ChapterHeader } from "../game/GameUI";
import { useGame } from "../game/GameProvider";
import { fieldType } from "@/lib/game";

type Resp = ExitPayload & { estimateAtSize: ExitEstimate | null; error?: string };
interface Jup { size?: number; available: boolean; reason?: string; outUsd?: number; haircutVs10?: number; reliable?: boolean; baselineGap?: number; at?: string }

const money = (n: number) => `$${n >= 100 ? Math.round(n).toLocaleString("en-US") : n.toFixed(2)}`;
// slider position 0..100 -> $1..$100,000 on a log scale
const toUsd = (p: number) => Math.round(Math.pow(10, (p / 100) * 5) * 100) / 100;

function Confidence({ level }: { level: string }) {
  const n = level === "high" ? 3 : level === "medium" ? 2 : 1;
  return <span className="conf" role="img" aria-label={`Confidence: ${level}`}>{[1, 2, 3].map((i) => <i key={i} className={i <= n ? "on" : ""} />)}</span>;
}

function age(iso: string, snapshot: boolean) {
  if (snapshot) return `snapshot from ${new Date(iso).toLocaleString()}`;
  const s = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  return s < 60 ? `${s}s old` : `${Math.round(s / 60)} min old`;
}

export function ExitCheck({ mint }: { mint: string }) {
  const { award, meet, setChapter } = useGame();
  const [data, setData] = useState<Resp | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [pos, setPos] = useState(40); // about $100
  const [jup, setJup] = useState<Jup | null>(null);
  const [jBusy, setJBusy] = useState(false);
  const [est, setEst] = useState<ExitEstimate | null>(null);
  const moved = useRef(false);
  const size = toUsd(pos);

  useEffect(() => { setChapter(2); }, [setChapter]);

  useEffect(() => {
    let live = true;
    fetch(`/api/exit/${mint}`).then(async (r) => {
      const j = await r.json();
      if (!live) return;
      if (!r.ok) setErr(j.error ?? "Lookup failed"); else setData(j);
    }).catch(() => live && setErr("We could not reach the price service. Nothing was changed. Try again."));
    return () => { live = false; };
  }, [mint]);


  useEffect(() => {
    if (!data) return;
    const t = setTimeout(() => {
      fetch(`/api/exit/${mint}?size=${size}`).then((r) => r.json()).then((j) => setEst(j.estimateAtSize ?? null)).catch(() => {});
    }, 150);
    return () => clearTimeout(t);
  }, [size, mint, data]);

  useEffect(() => { if (est && est.refusal) award("refusal_seen"); }, [est, award]);
  // Field guide + "thin ice": derived from the engine's estimate at the size on the slider, never from an action
  useEffect(() => {
    if (!est || !data) return;
    const t = fieldType({ balance: 1, ruleId: "", freezeAuthority: data.token.freezeAuthority, refusal: est.refusal, haircut: est.haircut });
    if (t) meet([t]);
    if (est.haircut !== null && est.haircut >= 0.1) award("thin_ice");
  }, [est, data, meet, award]);

  const rec = data?.curve.recommendedMaxUsd ?? null;
  const symbol = data?.token.symbol ?? `${mint.slice(0, 4)}…${mint.slice(-4)}`;
  const topPools = useMemo(() => [...(data?.pools ?? [])].sort((a, b) => (b.reserveUsd ?? 0) - (a.reserveUsd ?? 0)).slice(0, 5), [data]);

  async function checkJupiter() {
    setJBusy(true);
    try { setJup({ ...(await (await fetch(`/api/jupiter?mint=${mint}&size=${size}`)).json()), size }); award("jupiter_checked"); }
    catch { setJup({ available: false, reason: "Could not reach Jupiter." }); }
    finally { setJBusy(false); }
  }

  if (err) return <p className="err" role="alert">{err}</p>;
  if (!data) return <ExitSkeleton />;

  const jupNow = jup && jup.size === size ? jup : null; // a quote belongs to the size it was asked for
  const mood = !est ? "thinking" : est.refusal ? "warning" : "idle";
  const snapshot = data.source === "fixture";

  return (
    <div>
      <ChapterHeader n={3} title="The Liquidity Lab" blurb="drag the size" />
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <Dusty state={mood} size={72} />
        <div>
          <h1 style={{ margin: 0 }}>{symbol}</h1>
          <p className="mono muted" style={{ wordBreak: "break-all", fontSize: 12 }}>{mint}</p>
        </div>
      </div>
      <p className="muted mono" style={{ fontSize: 13, marginTop: 8 }}>Data freshness: {age(data.capturedAt, snapshot)}{snapshot ? " (recorded, not live)" : ""}</p>

      <div className="card" style={{ marginTop: 12 }}>
        <p className="lab-label">SIMULATED EXIT · NOT AN EXECUTION QUOTE</p>
        <label htmlFor="size" style={{ display: "block", marginTop: 10 }}><strong>If you sold</strong> <span className="mono">{money(size)}</span> <strong>worth of it…</strong></label>
        <input id="size" className="instrument" type="range" min={0} max={100} step={1} value={pos}
          onChange={(e) => { setPos(Number(e.target.value)); if (!moved.current) { moved.current = true; award("exit_slider_used"); } }}
          style={{ width: "100%", margin: "12px 0" }} aria-valuetext={money(size)} />
        {est && est.exitValueUsd !== null && est.haircut !== null ? (
          <>
            <p aria-live="polite">…you would get about</p>
            <p className="big">{money(est.exitValueUsd)}</p>
            {est.method === "R3_interval" && est.exitLowUsd !== null && est.exitHighUsd !== null && <p className="muted mono" style={{ fontSize: 14, margin: "0 0 8px" }}>range {money(est.exitLowUsd)} to {money(est.exitHighUsd)}</p>}
            <p className="mono" style={{ fontSize: 14, margin: "0 0 10px" }}>Market price says <strong>{money(size)}</strong> · estimated exit <strong>{money(est.exitValueUsd)}</strong> · gap <strong>{money(Math.max(0, size - est.exitValueUsd))}</strong></p>
            <HaircutMeter haircut={est.haircut} />
            <p style={{ marginTop: 8 }}>Confidence <Confidence level={est.confidence} /> <span className="muted" style={{ fontSize: 13 }}>({est.confidence})</span></p>
          </>
        ) : est ? (
          <div className="warn" role="status"><strong>We will not guess.</strong> {est.refusalText}</div>
        ) : <p className="muted">Working it out…</p>}
        {!!est?.assumptions.length && <details><summary>assumptions</summary>{est.assumptions.map((a) => <p key={a} className="muted" style={{ fontSize: 13 }}>• {a}</p>)}</details>}
      </div>

      <div className="lab-visuals">
        <GravityWell est={est} sizeUsd={size} poolUsd={data.pools.filter((p) => p.isExitGrade).reduce((s, p) => s + (p.reserveUsd ?? 0), 0) || null} />
        <Heartbeat pools={data.pools} est={est} />
      </div>

      <div className="card">
        <h2>Size versus what you get back</h2>
        <ExitCurveChart points={data.curve.points} markerUsd={size} jupiterHaircut={jupNow?.available && jupNow.reliable ? jupNow.haircutVs10 : null} />
        <p style={{ marginTop: 8 }}>
          {rec ? <>Largest position that loses 5% or less: <strong className="mono">{money(rec)}</strong>.</> : <>No size we can estimate loses 5% or less.</>}
        </p>
        <hr className="tear" />
        <button className="btn ghost" onClick={checkJupiter} disabled={jBusy}>{jBusy ? "Asking Jupiter…" : `Check against Jupiter at ${money(size)}`}</button>
        {jupNow && (
          <p style={{ marginTop: 8 }} className={jupNow.available && jupNow.reliable ? "ok" : "warn"} role="status">
            {!jupNow.available ? <>Jupiter: {jupNow.reason}</> : !jupNow.reliable
              ? <>Jupiter&apos;s own $10 quote is {((jupNow.baselineGap ?? 0) * 100).toFixed(0)}% below this token&apos;s market price, so its route is not a fair reference here. We do not draw it.</>
              : <>Jupiter quote at {money(size)} implies about <strong>{(Math.max(0, jupNow.haircutVs10 ?? 0) * 100).toFixed(1)}%</strong> lost (green ring on the chart). Our estimate: {est?.haircut != null ? `${(est.haircut * 100).toFixed(1)}%` : "n/a"}. Quotes are indicative, not executed trades.</>}
          </p>
        )}
      </div>

      <details className="card">
        <summary>Evidence: pools and token facts</summary>
        <table className="plain" style={{ marginTop: 10 }}>
          <thead><tr><th>Pool</th><th>Venue</th><th>Liquidity</th><th>24h trades</th></tr></thead>
          <tbody>
            {topPools.map((p) => (
              <tr key={p.address}><td className="mono">{p.quoteSymbol}</td><td>{p.dexId} <span className="muted">({p.dexKind})</span></td><td className="mono">{p.reserveUsd === null ? "n/a" : money(p.reserveUsd)}</td><td className="mono">{p.tx24h ?? "n/a"}</td></tr>
            ))}
          </tbody>
        </table>
        <p className="muted" style={{ fontSize: 13, marginTop: 8 }}>
          Mint authority: {data.token.mintAuthority}. Freeze authority: {data.token.freezeAuthority}. Program: {data.token.program}{data.token.extensions.length ? ` (${data.token.extensions.join(", ")})` : ""}.
        </p>
      </details>

      <p className="footer">
        <Attribution /> · On-chain data provided by <a href="https://www.geckoterminal.com">GeckoTerminal</a>; market data provided by <a href="https://www.coingecko.com/en/api">CoinGecko</a>.
        Haircuts, ranges and labels are Safaigiri&apos;s own estimates, not CoinGecko fields. <a href="/validation">How wrong are we?</a> · <a href={`/api/og/${mint}?size=${Math.round(size)}`}>Share card</a>
      </p>
    </div>
  );
}
