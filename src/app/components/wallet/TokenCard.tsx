"use client";

import Link from "next/link";
import type { ScanResult } from "@/lib/scan";
import { useGame } from "../../game/GameProvider";
import { fieldType } from "@/lib/game";
import { Attribution } from "../Attribution";
import { useLang } from "../Lang";
import { useState } from "react";
import { useConnection } from "@solana/wallet-adapter-react";
import { traceAccount, type Trace } from "@/lib/provenance";
import { labelAddress } from "@/lib/chowk";
import { explorerTx } from "@/lib/cluster";

type Row = ScanResult["rows"][number];
const money = (n: number | null) => (n === null ? "unpriced" : n < 100 ? `$${n.toFixed(2)}` : `$${Math.round(n).toLocaleString("en-US")}`);

const KIND: Record<string, string> = { exit: "Has a buyer", close: "Empty", burn: "No takers", keep: "Left alone", review: "Needs a human look" };

export const rowType = (r: Row) => ({ balance: r.holding.balance, ruleId: r.decision.ruleId, freezeAuthority: r.token?.freezeAuthority ?? null, refusal: r.estimate?.refusal ?? null, haircut: r.estimate?.haircut ?? null });

/** One token as a ledger line. Each verdict is marked differently; unknowns are plainly incomplete. */
function Trail({ r, wallet }: { r: Row; wallet: string }) {
  const { connection } = useConnection();
  const { award } = useGame();
  const [t, setT] = useState<Trace | null | "none">(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const account = r.accounts[0]?.pubkey;
  if (!account) return null;
  async function go() {
    setBusy(true); setErr(null);
    try {
      const x = await traceAccount(connection, account!, wallet);
      setT(x ?? "none");
      award("trail_followed");
    } catch { setErr("Could not read the history just now. Nothing was changed."); } finally { setBusy(false); }
  }
  const short = (s: string) => `${s.slice(0, 4)}…${s.slice(-4)}`;
  return (
    <div style={{ margin: "6px 0" }}>
      {t === null && <button className="btn ghost" onClick={go} disabled={busy}>{busy ? "Reading the chain…" : "Where did this come from?"}</button>}
      {err && <p className="err" role="alert" style={{ fontSize: 13 }}>{err}</p>}
      {t === "none" && <p className="muted" style={{ fontSize: 13 }}>No transactions found for this account.</p>}
      {t && t !== "none" && (
        <p style={{ fontSize: 13 }} aria-live="polite">
          First transaction {t.firstSeen ? `on ${new Date(t.firstSeen * 1000).toLocaleDateString()}` : "(time unknown)"}, paid for by <span className="mono">{short(t.payer)}</span> ({labelAddress(t.payer).known ? labelAddress(t.payer).name : "an unlabelled address: we do not know whose it is"}).{" "}
          {t.unsolicited ? <strong>You did not sign it: this token arrived without you asking.</strong> : "You signed it yourself."}
          {t.truncated && " This account has 1,000+ transactions, so the oldest one we can see may not be its first."}{" "}
          <a href={explorerTx(t.signature)} target="_blank" rel="noreferrer">See it on the explorer</a>
          <span className="muted"> · An unsolicited arrival is a fact about one transaction, not proof the sender is a scammer.</span>
        </p>
      )}
    </div>
  );
}

export function TokenCard({ r, index, onEvidence, asOf, source, wallet }: { r: Row; index: number; onEvidence: (addr: string) => void; asOf?: string; source?: "live" | "fixture" | "sample"; wallet?: string }) {
  const { award } = useGame();
  const [lang] = useLang();
  const v = r.decision.verdict;
  const unknown = r.decision.ruleId === "REVIEW_CANNOT_ESTIMATE" || r.decision.ruleId === "REVIEW_NO_DATA";
  const sym = r.holding.symbol ?? `${r.holding.address.slice(0, 4)}…${r.holding.address.slice(-4)}`;
  const cls = unknown ? "spec-unknown" : `spec-${v}`;

  return (
    <div className={`spec ${cls}`} style={{ ["--i" as string]: index }}>
      {unknown && <span className="stamp">WE WILL NOT GUESS</span>}
      <div>
        <span className="kind">
          {v === "close" && <span className="drawer" aria-hidden />}
          {unknown ? "Not enough to go on" : KIND[v]} · <span className={`chip ${v}`}>{v}</span>
        </span>
        <p style={{ margin: "6px 0 0" }}><strong>{sym}</strong>{" "}
          <span className="muted mono" style={{ fontSize: 12 }}>{r.holding.address.slice(0, 4)}…{r.holding.address.slice(-4)}</span>
        </p>
        <p style={{ margin: "4px 0 0" }} lang={lang === "hi" && r.decision.reasonHi ? "hi-Latn" : "en"}>{lang === "hi" && r.decision.reasonHi ? r.decision.reasonHi : r.decision.reason}</p>
        {v === "burn" && <p className="muted" style={{ fontSize: 13, margin: "4px 0 0" }}>Burning cannot be undone. It is never done without your explicit confirmation.</p>}
        <details onToggle={(e) => { if ((e.target as HTMLDetailsElement).open) { award("evidence_opened"); onEvidence(r.holding.address); if (unknown) award("refusal_seen"); if (fieldType(rowType(r)) === "frozen") award("frozen_read"); } }}>
          <summary style={{ fontSize: 13 }}>Why this verdict?</summary>
          <p className="muted mono" style={{ fontSize: 12, marginTop: 4 }}>
            rule {r.decision.ruleId}
            {r.token?.liquidityUsd != null && ` · best pool ${money(r.token.liquidityUsd)}`}
            {r.estimate && ` · method ${r.estimate.method} (${r.estimate.confidence})`}
            {r.decision.flags.length > 0 && ` · flags: ${r.decision.flags.join(", ")}`}
          </p>
          <p className="muted mono" style={{ fontSize: 12 }}>
            data: CoinGecko wallet balances{r.token ? ", token pools, token price" : ""} · {source === "fixture" ? "recorded snapshot" : source === "sample" ? "built-in sample (simulated)" : "live"}{asOf ? ` · ${new Date(asOf).toLocaleString()}` : ""} · rent from Solana RPC · <Attribution />
          </p>
          {wallet && r.holding.balance > 0 && <Trail r={r} wallet={wallet} />}
          {r.estimate?.assumptions.map((a) => <p key={a} className="muted" style={{ fontSize: 12 }}>• {a}</p>)}
          {r.holding.balance > 0 && <Link href={`/token/${r.holding.address}`} style={{ fontSize: 13 }}>Open the Liquidity Lab for this token →</Link>}
        </details>
      </div>
      <div className="mono" style={{ textAlign: "right" }}>{money(r.holding.valueUsd)}</div>
    </div>
  );
}
