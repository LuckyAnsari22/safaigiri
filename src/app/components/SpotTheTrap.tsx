"use client";

import { useEffect, useState } from "react";

const PAIR = [
  { mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263" },
  { mint: "A3H3i6NApqJhuW17dXV6jdfKcJPmrRdz9dyAufWBXqnD" },
];
const SIZE = 1000;
interface Reveal { symbol: string; haircut: number | null; refused: boolean; exit: number | null; source: string }
const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

/** A 10-second game on the front page. Both tokens are real; before the pick you see only what a wallet shows (balance x price). */
export function SpotTheTrap() {
  const [order, setOrder] = useState<number[]>([0, 1]);
  const [pick, setPick] = useState<number | null>(null);
  const [res, setRes] = useState<Reveal[] | null>(null);
  const [busy, setBusy] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- shuffled once on the client so the answer is not always the same card
  useEffect(() => { if (Math.random() < 0.5) setOrder([1, 0]); }, []);

  async function choose(slot: number) {
    if (busy || pick !== null) return;
    setPick(slot); setBusy(true);
    try {
      const out = await Promise.all(order.map(async (idx) => {
        const j = await (await fetch(`/api/exit/${PAIR[idx].mint}?size=${SIZE}`)).json();
        const e = j.estimateAtSize;
        return { symbol: j.token?.symbol ?? "?", haircut: e?.haircut ?? null, refused: !!e?.refusal, exit: e?.exitValueUsd ?? null, source: j.source } as Reveal;
      }));
      setRes(out);
    } catch { setRes(null); setPick(null); }
    finally { setBusy(false); }
  }

  const better = res ? (res[0].refused !== res[1].refused ? (res[0].refused ? 1 : 0) : (res[0].haircut ?? 1) <= (res[1].haircut ?? 1) ? 0 : 1) : null;
  const right = pick !== null && better === pick;
  return (
    <section className="card trap" aria-labelledby="trap-h">
      <h2 id="trap-h">Spot the trap</h2>
      <p className="muted">Same {usd(SIZE)} each. Which one can you sell?</p>
      <div className="trap-cards">
        {order.map((idx, slot) => {
          const r = res?.[slot];
          const win = better === slot;
          return (
            <button key={idx} className={`trap-card${pick === slot ? " picked" : ""}${r ? (win ? " win" : " lose") : ""}`} onClick={() => choose(slot)} disabled={pick !== null} aria-label={`Token ${slot ? "B" : "A"}`}>
              <span className="trap-face front"><b>{slot ? "B" : "A"}</b><span className="trap-n mono">{usd(SIZE)}</span></span>
              <span className="trap-face back">
                {r ? <><b>{r.symbol}</b>{r.refused ? <span className="trap-n mono">no buyer</span> : <span className="trap-n mono">{r.exit ? usd(r.exit) : "n/a"}</span>}<span className="mono">{r.refused ? "refused at this size" : `${((r.haircut ?? 0) * 100).toFixed(1)}% lost on the way out`}</span></> : <span className="mono">asking the pool…</span>}
              </span>
            </button>
          );
        })}
      </div>
      {res && better !== null && <p className={right ? "ok" : "warn"} role="status"><strong>{right ? "Nice." : "Not that one."}</strong> {res[better].symbol} is the sellable one. {res[0].source === "live" ? "Live" : "Snapshot"}.</p>}
      {pick !== null && !busy && <button className="btn ghost" onClick={() => { setPick(null); setRes(null); setOrder((o) => [o[1], o[0]]); }}>Play again</button>}
    </section>
  );
}
