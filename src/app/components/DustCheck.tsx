"use client";

import { useState } from "react";
import { useConnection } from "@solana/wallet-adapter-react";
import type { ScanResult } from "@/lib/scan";
import { traceAccount } from "@/lib/provenance";
import { dustReasons, isSuspectAirdrop } from "@/lib/chowk";

const MAX = 10;
interface Out { sym: string; reasons: string[]; suspect: boolean }

/** Looks at up to ten small or unpriced tokens, reads where each came from, and lists every reason it flags. Patterns, not proof. */
export function DustCheck({ res }: { res: ScanResult }) {
  const { connection } = useConnection();
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<Out[] | null>(null);
  const cands = res.rows.filter((r) => r.holding.balance > 0 && r.accounts[0] && (r.holding.valueUsd === null || r.holding.valueUsd < 1)).slice(0, MAX);
  if (cands.length === 0) return null;

  async function run() {
    setBusy(true);
    const list: Out[] = [];
    for (const r of cands) {
      let unsolicited: boolean | null = null;
      try { unsolicited = (await traceAccount(connection, r.accounts[0].pubkey, res.wallet))?.unsolicited ?? null; } catch { /* leave unknown */ }
      const reasons = dustReasons({ unsolicited, valueUsd: r.holding.valueUsd, hasPool: r.token ? r.token.poolCount > 0 : null, name: r.holding.name, symbol: r.holding.symbol });
      list.push({ sym: r.holding.symbol ?? `${r.holding.address.slice(0, 4)}…${r.holding.address.slice(-4)}`, reasons, suspect: isSuspectAirdrop(reasons) });
    }
    setOut(list); setBusy(false);
  }

  return (
    <div className="card" style={{ marginTop: 12 }}>
      <h2>Dust check</h2>
      <p className="muted" style={{ fontSize: 14 }}>Checks up to {MAX} small or unpriced tokens for the signs of a suspect airdrop: arrived unsigned, no price, no pool, bait in the name. It reads the chain; it changes nothing.</p>
      <button className="btn ghost" onClick={run} disabled={busy}>{busy ? "Reading the chain…" : `Check ${cands.length} token${cands.length === 1 ? "" : "s"}`}</button>
      {out && (
        <ul style={{ marginTop: 8, marginLeft: 18, fontSize: 14 }} aria-live="polite">
          {out.map((o) => <li key={o.sym + o.reasons.join()}><strong>{o.sym}</strong> {o.suspect ? <span className="chip burn">suspect airdrop</span> : <span className="chip keep">no strong sign</span>}{" "}{o.reasons.length ? o.reasons.join("; ") + "." : "No signs found."}</li>)}
        </ul>
      )}
      {out && <p className="muted" style={{ fontSize: 12 }}>A suspect airdrop is a pattern, not proof. Check any token yourself before you decide, and never open links in a token&apos;s name.</p>}
    </div>
  );
}
