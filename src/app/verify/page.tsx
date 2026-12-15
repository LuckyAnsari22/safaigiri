"use client";

import { useEffect, useState } from "react";
import { useConnection } from "@solana/wallet-adapter-react";
import { TopBar } from "../components/TopBar";
import { explorerTx } from "@/lib/cluster";
import { summarizeTx, type TxSummary } from "@/lib/receipt";

const sol = (l: number) => (l / 1e9).toFixed(6);
const short = (s: string) => `${s.slice(0, 4)}…${s.slice(-4)}`;
const SIG_RE = /^[1-9A-HJ-NP-Za-km-z]{80,90}$/;

export default function VerifyPage() {
  const { connection } = useConnection();
  const [sig, setSig] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [out, setOut] = useState<TxSummary | null>(null);

  async function check(s = sig) {
    const id = s.trim();
    setErr(null); setOut(null);
    if (!SIG_RE.test(id)) { setErr("That does not look like a transaction signature. It is about 88 letters and numbers."); return; }
    setBusy(true);
    try {
      const tx = await connection.getParsedTransaction(id, { commitment: "confirmed", maxSupportedTransactionVersion: 0 });
      const sum = summarizeTx(id, tx);
      if (!sum) setErr("The network has no confirmed transaction with this signature (yet). Check the signature and try again.");
      else setOut(sum);
    } catch {
      setErr("Could not reach the Solana network. Nothing was changed. Try again.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("sig");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the shared link once on load
    if (q) { setSig(q); void check(q); }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once for a shared link
  }, []);

  return (
    <main className="wrap" id="main">
      <TopBar />
      <hr className="tear" />
      <h1>Check a receipt</h1>
      <p className="muted" style={{ maxWidth: 560 }}>
        Paste a transaction signature from a Safaigiri receipt. This page asks the Solana network what that transaction did. It does not rely on anything Safaigiri saved.
      </p>
      <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 320px" }}>
          <label htmlFor="sig" className="sr-only">Transaction signature</label>
          <input id="sig" type="text" value={sig} onChange={(e) => setSig(e.target.value)} placeholder="Paste a transaction signature" onKeyDown={(e) => e.key === "Enter" && !busy && check()} />
        </div>
        <button className="btn" onClick={() => check()} disabled={busy || !sig.trim()}>{busy ? "Asking the network…" : "Check"}</button>
      </div>
      {err && <p className="err" role="alert" style={{ marginTop: 12 }}>{err}</p>}
      {out && (
        <section className="card" style={{ marginTop: 16 }} aria-live="polite">
          <p>{out.ok ? <span className="confirmed">CONFIRMED ON CHAIN</span> : <strong style={{ color: "var(--red)" }}>This transaction FAILED on chain: {out.error}</strong>}</p>
          <table className="plain">
            <tbody>
              <tr><td>Wallet that paid the fee</td><td className="mono">{short(out.feePayer)}</td></tr>
              <tr><td>Time</td><td className="mono">{out.blockTime ? new Date(out.blockTime * 1000).toLocaleString() : "unknown"} (slot {out.slot})</td></tr>
              <tr><td>Accounts closed</td><td className="mono">{out.closes.length}</td></tr>
              <tr><td>Token burns</td><td className="mono">{out.burns.length}</td></tr>
              <tr><td>Network fee</td><td className="mono">{sol(out.feeLamports)} SOL</td></tr>
              <tr><td><strong>SOL change for that wallet</strong></td><td className="mono"><strong>{out.feePayerChangeLamports >= 0 ? "+" : ""}{sol(out.feePayerChangeLamports)} SOL</strong></td></tr>
            </tbody>
          </table>
          <p style={{ marginTop: 8 }}>
            {out.onlyCleanupActions
              ? "Every instruction in this transaction is a token-account close or a token burn. Nothing else was done."
              : out.otherInstructions > 0
                ? <strong style={{ color: "var(--red)" }}>This transaction also contains {out.otherInstructions} other instruction(s). It is not a plain Safaigiri cleanup.</strong>
                : "No closes or burns were found in this transaction."}
          </p>
          <p className="muted mono" style={{ fontSize: 12 }}>
            <a href={explorerTx(out.signature)} target="_blank" rel="noreferrer">Open in the Solana explorer</a> · read directly from the Solana RPC
          </p>
        </section>
      )}
    </main>
  );
}
