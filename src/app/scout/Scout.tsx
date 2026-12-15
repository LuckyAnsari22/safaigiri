"use client";

import Link from "next/link";
import { useCallback, useState } from "react";

interface Row {
  mint: string; symbol: string; name: string; priceUsd: number | null; change24h: number | null;
  marketCapUsd: number | null; fdvUsd: number | null; poolReserveUsd: number | null; volume24hUsd: number | null;
  sizeUsd: number; exitUsd: number | null; haircut: number | null; refusal: string | null; refusalText: string | null;
}
type State = { s: "idle" } | { s: "busy" } | { s: "err"; msg: string } | { s: "ok"; rows: Row[]; at: string; mode: string };

const usd = (n: number | null) => (n === null ? "n/a" : "$" + (n >= 1e9 ? (n / 1e9).toFixed(1) + "B" : n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? Math.round(n).toLocaleString("en-US") : n.toFixed(2)));

export function Scout() {
  const [st, setSt] = useState<State>({ s: "idle" });
  const go = useCallback(async (mode: "pumping" | "stocks") => {
    setSt({ s: "busy" });
    try {
      const r = await fetch(`/api/scout?mode=${mode}`);
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "Scout failed");
      setSt({ s: "ok", rows: j.rows, at: j.capturedAt, mode });
    } catch (e) { setSt({ s: "err", msg: e instanceof Error ? e.message : "Failed" }); }
  }, []);

  return (
    <section className="card" aria-live="polite">
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button className="btn" onClick={() => go("pumping")} disabled={st.s === "busy"}>Scan pumping tokens</button>
        <button className="btn ghost" onClick={() => go("stocks")} disabled={st.s === "busy"}>Scan tokenized stocks</button>
      </div>
      {st.s === "busy" && <p className="muted mono" style={{ marginTop: 12 }}>megafilter → pools → exit model…</p>}
      {st.s === "err" && <p className="err" style={{ marginTop: 12 }}>{st.msg}</p>}
      {st.s === "ok" && (
        <>
          <div style={{ overflowX: "auto", marginTop: 14 }}>
            <table className="mono" style={{ width: "100%", fontSize: 13, borderCollapse: "collapse" }}>
              <thead><tr style={{ textAlign: "left" }}>
                <th>Token</th><th>24h</th><th>Market cap</th><th>Pool reserve</th><th>Sell $1,000 returns</th><th>Lost</th><th />
              </tr></thead>
              <tbody>
                {st.rows.map((r) => (
                  <tr key={r.mint} style={{ borderTop: "2px solid rgba(0,0,0,.15)" }}>
                    <td><b>{r.symbol}</b></td>
                    <td>{r.change24h === null ? "n/a" : (r.change24h > 0 ? "+" : "") + r.change24h.toFixed(0) + "%"}</td>
                    <td>{usd(r.marketCapUsd ?? r.fdvUsd)}</td>
                    <td>{usd(r.poolReserveUsd)}</td>
                    <td>{r.refusal ? <b>no buyer</b> : usd(r.exitUsd)}</td>
                    <td>{r.haircut === null ? "-" : (r.haircut * 100).toFixed(1) + "%"}</td>
                    <td><Link href={`/token/${r.mint}`}>open</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted" style={{ fontSize: 12, marginTop: 10 }}>
            {new Date(st.at).toUTCString()} · hype columns from CoinGecko megafilter, reality columns from pool reserves + Safaigiri&apos;s exit model (an estimate).
          </p>
        </>
      )}
    </section>
  );
}
