"use client";

import { useEffect, useState } from "react";

interface Rec {
  available: boolean; realizedUsd: number | null; unrealizedUsd: number | null; tokens: number | null;
  top: { symbol: string; realizedUsd: number | null; unrealizedUsd: number | null; buys: number; sells: number }[];
  recent: { at: string; kind: string; dex: string; from: string; to: string; usd: number | null; anomalous: boolean }[];
}
const d = (n: number | null) => (n === null ? "n/a" : (n < 0 ? "-$" : "+$") + Math.abs(Math.round(n)).toLocaleString("en-US"));

/** The wallet's own record from CoinGecko (PnL and trades), shown beside the paper-vs-exit story. Live wallets only. */
export function WalletRecord({ wallet }: { wallet: string }) {
  const [rec, setRec] = useState<Rec | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    let off = false;
    fetch(`/api/wallet-record?wallet=${wallet}`).then((r) => r.json()).then((j) => { if (off) return; if (j.error) setErr(j.error); else setRec(j); }).catch(() => !off && setErr("Could not load."));
    return () => { off = true; };
  }, [wallet]);
  if (err || !rec || !rec.available) return null;
  return (
    <div className="card" aria-labelledby="wrec-h">
      <h2 id="wrec-h">Wallet record</h2>
      <div className="tiles">
        <div className="tile"><span className="tile-k mono">realized PnL</span><span className="tile-v">{d(rec.realizedUsd)}</span></div>
        <div className="tile"><span className="tile-k mono">paper PnL (unrealized)</span><span className="tile-v">{d(rec.unrealizedUsd)}</span></div>
        <div className="tile"><span className="tile-k mono">tokens traded</span><span className="tile-v">{rec.tokens ?? "n/a"}</span></div>
      </div>
      <p className="muted" style={{ fontSize: 13 }}>Paper PnL marks every bag at its quoted price. The cards below show what a sale would really return.</p>
      {rec.top.length > 0 && (
        <table className="mono" style={{ width: "100%", fontSize: 13, borderCollapse: "collapse" }}>
          <thead><tr style={{ textAlign: "left" }}><th>Token</th><th>Realized</th><th>Paper</th><th>Buys / sells</th></tr></thead>
          <tbody>{rec.top.map((t) => (
            <tr key={t.symbol} style={{ borderTop: "2px solid rgba(0,0,0,.15)" }}><td><b>{t.symbol}</b></td><td>{d(t.realizedUsd)}</td><td>{d(t.unrealizedUsd)}</td><td>{t.buys} / {t.sells}</td></tr>
          ))}</tbody>
        </table>
      )}
      {rec.recent.length > 0 && (
        <details style={{ marginTop: 8 }}>
          <summary>recent trades</summary>
          <ul className="mono" style={{ fontSize: 12, margin: "6px 0 0", paddingLeft: 16 }}>
            {rec.recent.map((t, i) => <li key={i}>{new Date(t.at).toISOString().slice(5, 16).replace("T", " ")} · {t.kind} · {t.from} → {t.to} · {t.usd === null ? "n/a" : "$" + t.usd.toFixed(2)} · {t.dex}{t.anomalous ? " · flagged" : ""}</li>)}
          </ul>
        </details>
      )}
      <p className="muted mono" style={{ fontSize: 12 }}><a href="https://www.coingecko.com/en/api?utm_source=safaigiri&utm_medium=referral" target="_blank" rel="noreferrer">Data by Coingecko API</a></p>
    </div>
  );
}
