"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { PublicKey, type Transaction } from "@solana/web3.js";
import type { ScanResult } from "@/lib/scan";
import { ChapterHeader } from "./game/GameUI";
import { useGame } from "./game/GameProvider";
import { Dusty } from "./components/brand/Brand";
import { Attribution } from "./components/Attribution";
import { SuccessMoment } from "./components/SuccessMoment";
import { buildCleanupTxs, confirmByPolling, simulate, type CleanupItem, type SimResult } from "@/lib/tx";
import { explorerTx } from "@/lib/cluster";
import { RECEIPT_NOTE, type ReceiptFile } from "@/lib/receipt";

const FEE_PER_TX_LAMPORTS = 5000; // one signature
const HOLD_MS = 1200;
const sol = (l: number) => (l / 1e9).toFixed(6);
const short = (s: string) => `${s.slice(0, 4)}…${s.slice(-4)}`;

type Row = ScanResult["rows"][number];

interface Review {
  txs: Transaction[];
  sims: SimResult[];
  simulation: "local" | "rpc";
  items: (CleanupItem & { symbol: string })[];
  expectedNet: number;
  balanceBefore: number;
  rehearsal: boolean;
  txCount: number;
}

/** Hold-to-confirm: the only way to start a burn. Keyboard: hold Space or Enter. Release cancels. */
function HoldButton({ label, onConfirm, disabled }: { label: string; onConfirm: () => void; disabled?: boolean }) {
  const [p, setP] = useState(0);
  const raf = useRef<number | null>(null);
  const t0 = useRef(0);
  const fired = useRef(false);

  const stop = () => { if (raf.current) cancelAnimationFrame(raf.current); raf.current = null; setP(0); };
  const tick = () => {
    // eslint-disable-next-line react-hooks/purity -- runs from requestAnimationFrame, never during render
    const f = Math.min(1, (performance.now() - t0.current) / HOLD_MS);
    setP(f);
    if (f >= 1) { if (!fired.current) { fired.current = true; onConfirm(); } stop(); return; }
    raf.current = requestAnimationFrame(tick);
  };
  const start = () => { if (disabled || raf.current) return; fired.current = false; t0.current = performance.now(); raf.current = requestAnimationFrame(tick); };
  useEffect(() => stop, []);

  return (
    <button
      className="btn" disabled={disabled}
      style={{ background: "var(--red)", borderColor: "var(--red)", position: "relative", overflow: "hidden", minWidth: 260 }}
      onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
      onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); start(); } }}
      onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") stop(); }}
      onClick={(e) => e.preventDefault()}
    >
      <span style={{ position: "absolute", inset: 0, width: `${p * 100}%`, background: "rgba(0,0,0,0.3)" }} aria-hidden />
      <span style={{ position: "relative" }}>{label} (hold)</span>
    </button>
  );
}

export function Cleanup({ res }: { res: ScanResult }) {
  const { connection } = useConnection();
  const { publicKey, signAllTransactions, signTransaction } = useWallet();
  const { award, setChapter, setScene } = useGame();
  const [understoodFor, setUnderstoodFor] = useState<unknown>(null); // the review the user acknowledged; a new review resets it
  const actionable = useMemo(() => res.rows.filter((r) => (r.decision.verdict === "close" || r.decision.verdict === "burn") && r.accounts.length > 0), [res]);
  const [picked, setPicked] = useState<Set<string>>(() => new Set(actionable.filter((r) => !r.decision.needsSecondConfirm).map((r) => r.holding.address)));
  const [ack, setAck] = useState(false);
  const [review, setReview] = useState<Review | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<{ sigs: string[]; actualNet: number; expectedNet: number; items: Review["items"]; fees: number | null; at: string; unresolved: number; failure: string | null } | null>(null);

  const mine = publicKey?.toBase58() === res.wallet;
  useEffect(() => { setChapter(done ? 6 : review ? (review.rehearsal ? 4 : 5) : 3); }, [done, review, setChapter]);
  useEffect(() => { if (done) award("receipt_viewed"); }, [done, award]);
  // The jar shows a solid coin only after real on-chain confirmation; a practice run shows a labelled ghost.
  useEffect(() => {
    if (done) setScene(done.unresolved === 0 && done.sigs.length > 0 ? { dusty: "success", jar: "confirmed" } : { dusty: "warning", jar: "discovery" });
    else if (review?.rehearsal) setScene({ dusty: "thinking", jar: "preview" });
    else if (review) setScene({ dusty: "warning", jar: "discovery" });
  }, [done, review, setScene]);
  const demo = res.source !== "live";
  const chosen = actionable.filter((r) => picked.has(r.holding.address));
  const needsAck = chosen.some((r) => r.decision.needsSecondConfirm);
  const hasBurn = chosen.some((r) => r.decision.verdict === "burn");

  function toggle(r: Row) {
    setReview(null);
    if (picked.has(r.holding.address)) award("kept_after_review");
    setPicked((s) => { const n = new Set(s); if (n.has(r.holding.address)) n.delete(r.holding.address); else n.add(r.holding.address); return n; });
  }

  async function prepare(rehearsal: boolean) {
    setBusy(true); setErr(null); setDone(null);
    try {
      const items = chosen.flatMap((r) =>
        r.accounts.map((a) => ({
          action: r.decision.verdict as "close" | "burn",
          account: a.pubkey, mint: a.mint, program: a.program, amountRaw: a.amountRaw, decimals: a.decimals, lamports: a.lamports,
          symbol: r.holding.symbol ?? short(r.holding.address),
        })),
      );
      if (items.length === 0) throw new Error("Nothing selected.");
      if (res.source === "sample") {
        // The built-in sample wallet has no real accounts: rehearse locally, with no network at all.
        const rent = items.reduce((s, i) => s + i.lamports, 0);
        award("practice_run"); if (items.some((i) => i.action === "close")) award("practice_run_with_close");
        const n = Math.ceil(items.length / 8);
        setReview({ txs: [], sims: [], simulation: "local", items, rehearsal: true, txCount: n, expectedNet: rent - FEE_PER_TX_LAMPORTS * n, balanceBefore: 0 });
        return;
      }
      const owner = publicKey ?? new PublicKey(res.wallet); // a practice run needs no wallet at all
      const txs = await buildCleanupTxs(connection, owner, items);
      const sims = await Promise.all(txs.map((t) => simulate(connection, t)));
      const rent = items.reduce((s, i) => s + i.lamports, 0);
      if (rehearsal) { award("practice_run"); if (items.some((i) => i.action === "close")) award("practice_run_with_close"); }
      setReview({
        txs, sims, simulation: "rpc", items, rehearsal, txCount: txs.length,
        expectedNet: rent - FEE_PER_TX_LAMPORTS * txs.length,
        balanceBefore: await connection.getBalance(owner, "confirmed"),
      });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not prepare the transaction.");
    } finally {
      setBusy(false);
    }
  }

  /** Re-read every account just before signing: abort if anything changed since the scan. */
  async function staleCheck(items: Review["items"]): Promise<string | null> {
    const infos = await connection.getMultipleParsedAccounts(items.map((i) => new PublicKey(i.account)), { commitment: "confirmed" });
    for (let k = 0; k < items.length; k++) {
      const v = infos.value[k];
      const it = items[k];
      if (!v) return `Account ${short(it.account)} no longer exists. Scan again.`;
      const d = v.data as { parsed?: { info?: { tokenAmount?: { amount: string } } } };
      if (v.lamports !== it.lamports || d.parsed?.info?.tokenAmount?.amount !== it.amountRaw)
        return `Account ${short(it.account)} changed since the scan. Nothing was sent. Scan again.`;
    }
    return null;
  }

  function downloadReceipt() {
    if (!done) return;
    const file: ReceiptFile = {
      app: "safaigiri", version: 1, createdAt: done.at, wallet: res.wallet, signatures: done.sigs,
      items: done.items.map((i) => ({ symbol: i.symbol, action: i.action, account: i.account, mint: i.mint, amountRaw: i.amountRaw, decimals: i.decimals, rentLamports: i.lamports })),
      expectedNetLamports: done.expectedNet, measuredNetLamports: done.actualNet, feesLamports: done.fees, note: RECEIPT_NOTE,
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(file, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url; a.download = `safaigiri-receipt-${done.at.slice(0, 10)}.json`; a.click();
    URL.revokeObjectURL(url);
  }

  async function send() {
    if (!review || review.rehearsal || !publicKey) return;
    if (!signAllTransactions && !signTransaction) { setErr("This wallet cannot sign transactions from a web page. Try Phantom, Solflare or Backpack. Nothing was sent."); return; }
    setBusy(true); setErr(null);
    try {
      const stale = await staleCheck(review.items);
      if (stale) throw new Error(stale);
      // Rebuild with a fresh blockhash right before signing: the one from the review may be minutes old and expire before it lands.
      const fresh = await buildCleanupTxs(connection, publicKey, review.items);
      const again = await Promise.all(fresh.map((t) => simulate(connection, t)));
      if (again.some((s) => !s.ok)) throw new Error("The final check failed, so nothing was sent. Scan again.");
      const signed: Transaction[] = signAllTransactions ? await signAllTransactions(fresh) : [];
      if (!signAllTransactions && signTransaction) for (const t of fresh) signed.push(await signTransaction(t));
      const sigs: string[] = [];
      let failure: string | null = null;
      for (const tx of signed) {
        try {
          const sig = await connection.sendRawTransaction(tx.serialize());
          await confirmByPolling(connection, sig, tx.lastValidBlockHeight!);
          sigs.push(sig);
        } catch (e) { failure = e instanceof Error ? e.message.slice(0, 160) : "A transaction did not confirm."; break; }
      }
      if (sigs.length === 0 && failure) throw new Error(failure);
      const after = await connection.getBalance(publicKey, "confirmed");
      let fees: number | null = 0;
      for (const sg of sigs) {
        try { const t = await connection.getTransaction(sg, { commitment: "confirmed", maxSupportedTransactionVersion: 0 }); fees = t?.meta ? (fees as number) + t.meta.fee : null; } catch { fees = null; }
        if (fees === null) break;
      }
      setDone({ sigs, actualNet: after - review.balanceBefore, expectedNet: review.expectedNet, items: review.items, fees, at: new Date().toISOString(), unresolved: signed.length - sigs.length, failure });
      setReview(null);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Sending failed.");
    } finally {
      setBusy(false);
    }
  }

  if (actionable.length === 0) return <p className="card">Nothing to close or burn in this wallet.</p>;
  const allOk = review ? review.simulation === "local" || review.sims.every((s) => s.ok) : false;
  const burnCount = review?.items.filter((i) => i.action === "burn" && i.amountRaw !== "0").length ?? 0;
  const canSign = !!review && !review.rehearsal && allOk && mine && !demo;

  const uiAmt = (raw: string, dec: number) => { const n = Number(raw) / 10 ** dec; return n >= 1 ? n.toLocaleString("en-US", { maximumFractionDigits: 2 }) : n.toPrecision(3); };

  return (
    <section className="card" style={{ marginTop: 12 }} aria-labelledby="cleanup-h">
      <ChapterHeader n={4} title="The Decision Board" blurb="you decide what is included. Nothing is pre-selected for burning." />
      <h2 id="cleanup-h">Clean up</h2>
      <p className="muted" style={{ fontSize: 14 }}>
        <strong>Close</strong> returns an empty account&apos;s deposit and can be undone by re-opening it. <strong>Burn</strong> destroys tokens for good. We never see your keys; your wallet signs. <Attribution />
      </p>

      <ul style={{ listStyle: "none", margin: "8px 0" }}>
        {actionable.map((r) => (
          <li key={r.holding.address} style={{ padding: "4px 0" }}>
            <label>
              <input type="checkbox" checked={picked.has(r.holding.address)} onChange={() => toggle(r)} disabled={busy} />{" "}
              <span className={`chip ${r.decision.verdict}`}>{r.decision.verdict}</span> {r.holding.symbol ?? short(r.holding.address)}
              {r.decision.needsSecondConfirm && <em className="muted"> (extra confirmation)</em>}
              <span className="muted" style={{ fontSize: 12 }}> · untick to keep it</span>
            </label>
          </li>
        ))}
      </ul>

      {needsAck && (
        <label style={{ display: "block", margin: "8px 0" }}>
          <input type="checkbox" checked={ack} onChange={(e) => { setAck(e.target.checked); setReview(null); }} /> I understand some selected tokens could not be priced, and burning them cannot be undone.
        </label>
      )}

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button className="btn ghost" onClick={() => prepare(true)} disabled={busy || chosen.length === 0 || (needsAck && !ack)}>
          Practice run (nothing is signed)
        </button>
        <button className="btn" onClick={() => prepare(false)} disabled={!mine || demo || busy || chosen.length === 0 || (needsAck && !ack)}>
          {busy && !review ? "Preparing…" : "Go to the final checkpoint"}
        </button>
      </div>
      {demo && <p className="muted" style={{ fontSize: 13, marginTop: 6 }}>{res.source === "sample" ? "SIMULATED sample wallet: nothing here is real, so signing is off. The practice run rehearses the whole flow on your device." : "Recorded snapshot: signing is switched off. The practice run still builds and simulates the real transactions."}</p>}
      {!mine && !demo && <p className="muted" style={{ fontSize: 13, marginTop: 6 }}>To sign, connect the wallet you scanned ({short(res.wallet)}). Practice runs work without it.</p>}
      {err && <p className="err" role="alert" style={{ marginTop: 8 }}>{err}</p>}

      {review && (
        <div style={{ marginTop: 16 }}>
          <hr className="tear" />
          <ChapterHeader n={review.rehearsal ? 5 : 6} title={review.rehearsal ? "The Practice Room" : "The Final Checkpoint"} blurb={review.rehearsal ? "a rehearsal: no wallet is asked to sign" : "exactly what will be signed"} />
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <Dusty state={allOk && review.rehearsal ? "thinking" : "warning"} size={64} />
            <h3 style={{ margin: 0 }}>{review.rehearsal ? "Practice run: this is what would happen" : "Review before signing"}</h3>
          </div>
          <table className="plain" style={{ marginTop: 8 }}>
            <thead><tr><th>Token</th><th>Account</th><th>Action</th><th style={{ textAlign: "right" }}>SOL back</th></tr></thead>
            <tbody>
              {review.items.map((i) => {
                const burning = i.action === "burn" && i.amountRaw !== "0";
                return (
                  <tr key={i.account}>
                    <td>{i.symbol}{burning && <><br /><span className="muted mono" style={{ fontSize: 11, wordBreak: "break-all" }}>mint {i.mint}</span></>}</td>
                    <td className="mono">{short(i.account)}</td>
                    <td>{burning ? <strong style={{ color: "var(--red)" }}>burn {uiAmt(i.amountRaw, i.decimals)} + close</strong> : "close (empty)"}</td>
                    <td className="mono" style={{ textAlign: "right" }}>{sol(i.lamports)}</td>
                  </tr>
                );
              })}
              <tr><td colSpan={3}>Network fee ({review.txCount} transaction{review.txCount === 1 ? "" : "s"}, estimated)</td><td className="mono" style={{ textAlign: "right" }}>−{sol(FEE_PER_TX_LAMPORTS * review.txCount)}</td></tr>
              <tr><td colSpan={3}><strong>Expected net to you</strong> <span className="muted">(an estimate until confirmed)</span></td><td className="mono" style={{ textAlign: "right" }}><strong>{sol(review.expectedNet)}</strong></td></tr>
            </tbody>
          </table>
          <p style={{ marginTop: 8 }}>
            {review.simulation === "local" ? <>Chain simulation: <strong>not run</strong> (sample walkthrough; no RPC request)</> : <>Simulation: {allOk ? <strong style={{ color: "var(--green)" }}>all passed</strong> : <strong style={{ color: "var(--red)" }}>FAILED, do not send</strong>}</>}
          </p>
          {!allOk && <pre className="mono" style={{ fontSize: 12, whiteSpace: "pre-wrap" }}>{review.sims.filter((s) => !s.ok).map((s) => s.error).join("\n")}</pre>}

          {review.rehearsal ? (
            <p className="ok" style={{ marginTop: 8 }}>Practice only. No wallet was asked to sign and nothing was sent.</p>
          ) : burnCount > 0 ? (
            <div style={{ marginTop: 8 }}>
              <p><strong>{burnCount} token balance{burnCount === 1 ? "" : "s"} will be destroyed and cannot be recovered.</strong> Closing the accounts is a separate, reversible step; burning is not.</p>
              <HoldButton label={busy ? "Waiting for wallet…" : "Burn and close"} onConfirm={send} disabled={!canSign || busy} />
              <details style={{ marginTop: 8 }}>
                <summary>Cannot hold a button? Use this instead</summary>
                <label style={{ display: "block", margin: "6px 0" }}>
                  <input type="checkbox" checked={understoodFor === review} onChange={(e) => setUnderstoodFor(e.target.checked ? review : null)} /> I have read the mint and amount above, and I understand burning is permanent.
                </label>
                <button className="btn" style={{ background: "var(--red)", borderColor: "var(--red)" }} onClick={send} disabled={!canSign || busy || understoodFor !== review}>Confirm burn and close</button>
              </details>
              <button className="btn ghost" style={{ marginTop: 8 }} onClick={() => setReview(null)} disabled={busy}>Cancel, change nothing</button>
            </div>
          ) : (
            <div style={{ marginTop: 8, display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className="btn go" onClick={send} disabled={!canSign || busy}>{busy ? "Waiting for wallet…" : "Close accounts"}</button>
              <button className="btn ghost" onClick={() => setReview(null)} disabled={busy}>Cancel</button>
            </div>
          )}
          {hasBurn && !review.rehearsal && <p className="muted" style={{ fontSize: 12, marginTop: 6 }}>Keyboard: hold Space or Enter.</p>}
        </div>
      )}

      {done && (
        <div style={{ marginTop: 16 }} aria-live="polite">
          <hr className="tear" />
          <ChapterHeader n={7} title="The Grand Receipt" blurb="printed from confirmed chain data" />
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
            <Dusty state={done.unresolved ? "warning" : "success"} size={96} />
            <div style={{ flex: "1 1 300px" }}>
            {done.unresolved === 0 && done.sigs.length > 0 && <SuccessMoment netLamports={done.actualNet} expectedLamports={done.expectedNet} txCount={done.sigs.length} />}
            <div className="slip-print">
              <h3>SAFAIGIRI RECEIPT</h3>
              <div className="line"><span>market data</span><Attribution /></div>
              <div className="line"><span>wallet</span><span>{short(res.wallet)}</span></div>
              <div className="line"><span>time</span><span>{new Date(done.at).toLocaleString()}</span></div>
              {done.items.map((i) => <div className="line" key={i.account}><span>{i.symbol} {i.action === "burn" && i.amountRaw !== "0" ? "burned + closed" : "closed"}</span><span>{sol(i.lamports)}</span></div>)}
              <div className="line"><span>rent planned</span><span>{sol(done.items.reduce((t, i) => t + i.lamports, 0))}</span></div>
              <div className="line"><span>fees {done.fees === null ? "(estimated)" : "(confirmed)"}</span><span>−{sol(done.fees ?? FEE_PER_TX_LAMPORTS * done.sigs.length)}</span></div>
              <div className="line"><span>net change in SOL (measured)</span><strong>{sol(done.actualNet)}</strong></div>
              <div className="line"><span>expected</span><span>{sol(done.expectedNet)}</span></div>
              <p style={{ marginTop: 8 }}>
                {done.unresolved > 0
                  ? <><strong style={{ color: "var(--red)" }}>{done.unresolved} transaction{done.unresolved === 1 ? "" : "s"} did not confirm</strong>{done.failure ? <> ({done.failure})</> : null}. Scan again to see the current state of your wallet.</>
                  : <><span className="confirmed">CONFIRMED</span> · {done.actualNet === done.expectedNet ? "matches the expected amount to the lamport." : "differs from expected; this can come from other activity in the wallet."}</>}
              </p>
              {done.sigs.map((s) => <div className="line" key={s}><a href={explorerTx(s)} target="_blank" rel="noreferrer">{short(s)}</a><a href={`/verify?sig=${s}`}>check it yourself</a></div>)}
              <button className="btn ghost" style={{ marginTop: 8 }} onClick={downloadReceipt}>Download receipt (JSON)</button>
            </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
