"use client";

import { useEffect, useState } from "react";
import type { TokenCheck, Level } from "@/lib/tokencheck";
import { Attribution } from "./Attribution";
import type { PoolInfo } from "@/lib/engine/types";

type Shield = { id: string; name: string; level: Level; verdict: string; fact: string };
const PTS: Record<Level, number> = { ok: 2, watch: 1, warn: 0, unknown: 1 };

/** Four layers from data we already read. Thresholds are ours (stated on the card), not CoinGecko fields. */
function shields(d: TokenCheck, pools: PoolInfo[] | null): Shield[] {
  const { mint, freeze } = d.authorities;
  const auth: Shield = mint === "unknown" && freeze === "unknown"
    ? { id: "auth", name: "Creator powers", level: "unknown", verdict: "Unreadable", fact: "mint and freeze status unavailable" }
    : freeze === "active" ? { id: "auth", name: "Creator powers", level: "warn", verdict: "Shattered", fact: "creator can freeze wallets" }
    : mint === "active" ? { id: "auth", name: "Creator powers", level: "watch", verdict: "Cracked", fact: "creator can still print more" }
    : { id: "auth", name: "Creator powers", level: "ok", verdict: "Unbreakable", fact: "mint and freeze both gone" };
  const t10 = d.holders.top10Pct;
  const whale: Shield = t10 === null ? { id: "whale", name: "Whale spread", level: "unknown", verdict: "Unreadable", fact: "holder list unavailable" }
    : { id: "whale", name: "Whale spread", level: t10 < 20 ? "ok" : t10 <= 50 ? "watch" : "warn", verdict: t10 < 20 ? "Balanced" : t10 <= 50 ? "Heavy" : "Whale trap", fact: `top 10 hold ${t10.toFixed(0)}%` };
  const depthUsd = pools ? pools.filter((p) => p.isExitGrade).reduce((s, p) => s + (p.reserveUsd ?? 0), 0) : null;
  const depth: Shield = depthUsd === null ? { id: "depth", name: "Pool depth", level: "unknown", verdict: "Unreadable", fact: "pool data unavailable" }
    : { id: "depth", name: "Pool depth", level: depthUsd >= 250_000 ? "ok" : depthUsd >= 25_000 ? "watch" : "warn", verdict: depthUsd >= 250_000 ? "Deep" : depthUsd >= 25_000 ? "Shallow" : "Puddle", fact: `$${Math.round(depthUsd).toLocaleString("en-US")} against SOL/USDC/USDT` };
  const sell = d.flow.sellShare;
  const flow: Shield = sell === null || d.flow.trades < 20 ? { id: "flow", name: "Sell pressure", level: "unknown", verdict: "Too few trades", fact: `${d.flow.trades} recent trades` }
    : { id: "flow", name: "Sell pressure", level: sell < 0.5 ? "ok" : sell <= 0.65 ? "watch" : "warn", verdict: sell < 0.5 ? "Buyers lead" : sell <= 0.65 ? "Leaning sell" : "Sellers rushing", fact: `${(sell * 100).toFixed(0)}% of recent volume is selling` };
  return [auth, whale, depth, flow];
}

function grade(sh: Shield[]) {
  const pts = sh.reduce((s, x) => s + PTS[x.level], 0);
  return pts >= 8 ? "S" : pts === 7 ? "A" : pts >= 5 ? "B" : pts >= 3 ? "D" : "REKT";
}

function XRay({ d, pools, mint }: { d: TokenCheck; pools: PoolInfo[] | null; mint: string }) {
  const sh = shields(d, pools);
  const g = grade(sh);
  return (
    <div className="xray">
      <ul className="shields">
        {sh.map((x, i) => (
          <li key={x.id} className={`shield sh-${x.level}`} style={{ "--i": i } as React.CSSProperties}>
            <span className="shield-ico" aria-hidden>{x.level === "ok" ? "⛨" : x.level === "warn" ? "✕" : x.level === "watch" ? "◭" : "?"}</span>
            <strong>{x.name}</strong>
            <em>{x.verdict}</em>
            <span className="mono">{x.fact}</span>
          </li>
        ))}
      </ul>
      <div className={`grade grade-${g === "REKT" ? "rekt" : g.toLowerCase()}`}>
        <span className="mono">survival grade</span>
        <b>{g}</b>
        <a href={`/api/og/${mint}`}>Share autopsy card</a>
      </div>
      <p className="muted xray-note mono">S 8 · A 7 · B 5–6 · D 3–4 · REKT 0–2 · our thresholds, not CoinGecko fields</p>
    </div>
  );
}

const MARK: Record<Level, { sym: string; word: string }> = { ok: { sym: "✓", word: "Fine" }, watch: { sym: "!", word: "Look closer" }, warn: { sym: "✕", word: "Careful" }, unknown: { sym: "?", word: "Unknown" } };

/** Plain-language "before you buy" check. Colour is never the only signal: each row has a symbol and a word. */
export function TokenCheckCard({ mint }: { mint: string }) {
  const [d, setD] = useState<TokenCheck | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [pools, setPools] = useState<PoolInfo[] | null>(null);
  useEffect(() => {
    let live = true;
    fetch(`/api/exit/${mint}`).then((r) => r.json()).then((j) => { if (live && Array.isArray(j.pools)) setPools(j.pools); }).catch(() => {});
    fetch(`/api/check/${mint}`).then(async (r) => { const j = await r.json(); if (!live) return; if (!r.ok) setErr(j.error ?? "Lookup failed"); else setD(j); })
      .catch(() => live && setErr("We could not reach the data service. Nothing was changed."));
    return () => { live = false; };
  }, [mint]);

  if (err) return <section className="card" aria-label="Before you buy"><h2>Before you buy</h2><p className="muted">{err}</p></section>;
  if (!d) return <section className="card" aria-busy="true" aria-label="Before you buy"><h2>Before you buy</h2><p className="muted">Reading holders and recent trades…</p></section>;
  return (
    <section className="card tcheck" aria-label="Before you buy">
      <h2>Before you buy</h2>
      <XRay d={d} pools={pools} mint={mint} />
      <details><summary>{d.headline}</summary>
      <ul className="tc-list">
        {d.findings.map((f) => (
          <li key={f.id} className={`tc-${f.level}`}>
            <span className="tc-mark" aria-hidden>{MARK[f.level].sym}</span>
            <div><strong><span className="sr-only">{MARK[f.level].word}: </span>{f.title}</strong><div className="muted">{f.detail}</div></div>
          </li>
        ))}
      </ul></details>
      <p className="muted" style={{ fontSize: 12 }}>
        {d.source === "fixture" ? `Snapshot from ${new Date(d.capturedAt).toLocaleString()}. ` : ""}Not advice. <Attribution /> · <a href="https://www.geckoterminal.com">GeckoTerminal</a>.
      </p>
    </section>
  );
}
