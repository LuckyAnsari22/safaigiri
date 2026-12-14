"use client";

import { useEffect, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { PublicKey } from "@solana/web3.js";
import { ed25519 } from "@noble/curves/ed25519";
import {
  PRIVATE_LABEL, addSeal, findPrivate, firstBroken, labelAddress, sha256Hex, textFlags, verdictLine,
  type Attestation, type Flag, type SealEntry,
} from "@/lib/chowk";

const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export const PATTERNS = [
  { t: "The free-claim page", look: "A token you never asked for, named like 'CLAIM 500 SOL', with a link.", do: "Do not open the link or connect your wallet. Use 'Where did this come from?' to see who sent it, then close or burn it." },
  { t: "The fake support agent", look: "Someone in a chat says your wallet is 'at risk' and asks you to verify or share your recovery phrase.", do: "Real support never asks for your recovery phrase. Leave the chat and use the official site you typed yourself." },
  { t: "The cloned voice", look: "A call that sounds like family, in a hurry, from a new number, asking you to send money.", do: "Hang up. Call back on the number you already have. Agree a family code word." },
  { t: "The look-alike address", look: "A tiny transfer from an address that starts and ends like one you use, hoping you copy it next time.", do: "Never copy an address from your history. Check every character, or use a saved contact." },
  { t: "The urgent email", look: "A message from your 'exchange' with a deadline and a link.", do: "Open the app or site yourself. Look at the web address before you type anything." },
];

function Box({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <section className="card" style={{ marginTop: 12 }}>
      <h2 style={{ marginBottom: 2 }}>{title}</h2>
      <p className="muted" style={{ fontSize: 14, marginTop: 0 }}>{sub}</p>
      {children}
    </section>
  );
}

export function ThagiDesk() {
  const [text, setText] = useState("");
  const [flags, setFlags] = useState<Flag[] | null>(null);
  return (
    <Box title="Thagi desk" sub="Paste a message, a link or a token name. Checked here in your browser against a short list of known scam patterns.">
      <label htmlFor="thagi" className="sr-only">Message or link to check</label>
      <textarea id="thagi" rows={4} value={text} onChange={(e) => { setText(e.target.value); setFlags(null); }} placeholder="Paste something suspicious…" style={{ width: "100%" }} />
      <button className="btn" onClick={() => setFlags(textFlags(text))} disabled={!text.trim()}>Check it</button>
      {flags && (
        <div aria-live="polite" style={{ marginTop: 8 }}>
          <p><strong>{verdictLine(flags)}</strong></p>
          <ul style={{ marginLeft: 18, fontSize: 14 }}>{flags.map((f) => <li key={f.id + f.why}><span className={`chip ${f.severity === "stop" ? "burn" : "keep"}`}>{f.severity}</span> {f.why}</li>)}</ul>
        </div>
      )}
      <details style={{ marginTop: 10 }}>
        <summary>Five scams to recognise</summary>
        <ul style={{ marginLeft: 18, fontSize: 14 }}>{PATTERNS.map((p) => <li key={p.t} style={{ margin: "6px 0" }}><strong>{p.t}.</strong> {p.look} <em>{p.do}</em></li>)}</ul>
      </details>
    </Box>
  );
}

export function PrivacyDesk() {
  const [text, setText] = useState("");
  const [done, setDone] = useState(false);
  const found = findPrivate(text);
  return (
    <Box title="Privacy check" sub="Paste text before you share it. It looks for Aadhaar, PAN, phone numbers, emails and seed phrases. Nothing leaves this page.">
      <label htmlFor="priv" className="sr-only">Text to check</label>
      <textarea id="priv" rows={3} value={text} onChange={(e) => { setText(e.target.value); setDone(false); }} placeholder="Paste text to check…" style={{ width: "100%" }} />
      <button className="btn" onClick={() => setDone(true)} disabled={!text.trim()}>Check it</button>
      {done && (
        <p aria-live="polite" style={{ marginTop: 8 }}>
          {found.length ? <>This text contains: {found.map((f) => `${f.count} × ${PRIVATE_LABEL[f.kind]}`).join("; ")}. Remove it before sharing.</> : "Nothing matched the patterns we know. That is not a guarantee."}
        </p>
      )}
    </Box>
  );
}

const SEAL_KEY = "safaigiri.seal.v1";
export function MuharDesk() {
  const [log, setLog] = useState<SealEntry[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [broken, setBroken] = useState<number | null>(null);
  useEffect(() => {
    try { const v = JSON.parse(localStorage.getItem(SEAL_KEY) ?? "[]"); if (Array.isArray(v)) setLog(v); } catch { /* start empty */ } // eslint-disable-line react-hooks/set-state-in-effect -- load once from this browser
  }, []);
  const save = (l: SealEntry[]) => { setLog(l); localStorage.setItem(SEAL_KEY, JSON.stringify(l)); };

  async function onFile(e: React.ChangeEvent<HTMLInputElement>, mode: "seal" | "check") {
    const f = e.target.files?.[0]; e.target.value = "";
    if (!f) return;
    const hash = await sha256Hex(await f.arrayBuffer());
    if (mode === "seal") { save(await addSeal(log, f.name, hash)); setMsg(`Sealed ${f.name}. Only its fingerprint (${hash.slice(0, 12)}…) was kept; the file never left your device.`); }
    else {
      const hit = log.find((x) => x.hash === hash);
      setMsg(hit ? `Match: this file is identical to "${hit.label}" sealed on ${new Date(hit.at).toLocaleString()}.` : `No match. ${f.name} is not identical to anything sealed here. It may have been changed, or never sealed.`);
    }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(log, null, 2)], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = "safaigiri-seal-log.json"; a.click(); URL.revokeObjectURL(url);
  }
  return (
    <Box title="Muhar desk (seal and verify)" sub="Seal a document's fingerprint now; prove later that a file has not been changed. Files are read in your browser and never uploaded. Entries are chained, so editing an old one breaks every later one.">
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <label className="btn">Seal a file<input type="file" onChange={(e) => onFile(e, "seal")} style={{ display: "none" }} /></label>
        <label className="btn ghost">Check a file<input type="file" onChange={(e) => onFile(e, "check")} style={{ display: "none" }} /></label>
        <button className="btn ghost" onClick={async () => setBroken(await firstBroken(log))} disabled={!log.length}>Check the chain</button>
        <button className="btn ghost" onClick={download} disabled={!log.length}>Download log</button>
      </div>
      {msg && <p aria-live="polite" style={{ marginTop: 8 }}>{msg}</p>}
      {broken !== null && <p role="status">{broken === -1 ? "The chain is intact: no entry has been edited." : <strong style={{ color: "var(--red)" }}>Entry {broken} does not fit the chain: something was edited.</strong>}</p>}
      {log.length > 0 && <table className="plain" style={{ marginTop: 8 }}><tbody>{log.map((e) => <tr key={e.i}><td>{e.i + 1}. {e.label}</td><td className="mono">{e.hash.slice(0, 12)}…</td><td className="muted">{new Date(e.at).toLocaleString()}</td></tr>)}</tbody></table>}
      <p className="muted" style={{ fontSize: 12 }}>This proves a file is unchanged since you sealed it. It does not prove the file was true to begin with, and the log lives only in this browser.</p>
    </Box>
  );
}

export function AttestDesk() {
  const { publicKey, signMessage } = useWallet();
  const [note, setNote] = useState("");
  const [out, setOut] = useState<Attestation | null>(null);
  const [paste, setPaste] = useState("");
  const [res, setRes] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  async function sign() {
    setErr(null);
    try {
      if (!publicKey || !signMessage) throw new Error("Connect a wallet that can sign messages first.");
      const message = `Safaigiri attestation\nI control this wallet.\nNote: ${note.slice(0, 200)}\nTime: ${new Date().toISOString()}`;
      const sig = await signMessage(new TextEncoder().encode(message));
      setOut({ app: "safaigiri", address: publicKey.toBase58(), message, signatureBase64: b64(sig) });
    } catch (e) { setErr(e instanceof Error ? e.message.slice(0, 160) : "Signing was cancelled."); }
  }
  function verify() {
    try {
      const a = JSON.parse(paste) as Attestation;
      const ok = ed25519.verify(unb64(a.signatureBase64), new TextEncoder().encode(a.message), new PublicKey(a.address).toBytes());
      setRes(ok ? `Valid: the holder of ${a.address.slice(0, 4)}…${a.address.slice(-4)} signed this message.` : "Not valid: the signature does not match this address and message.");
    } catch { setRes("That is not a Safaigiri attestation."); }
  }
  return (
    <Box title="Pehchaan desk (prove it is you)" sub="Sign a short message with your wallet: no transaction, no cost, no NFT. Anyone can check the result without trusting us.">
      <label htmlFor="note" className="sr-only">A short note</label>
      <input id="note" type="text" value={note} onChange={(e) => setNote(e.target.value)} placeholder="A short note, for example: seller of this laptop" />
      <button className="btn" onClick={sign} disabled={!publicKey}>Sign with my wallet</button>
      {err && <p className="err" role="alert">{err}</p>}
      {out && <pre className="mono" style={{ fontSize: 12, whiteSpace: "pre-wrap", marginTop: 8 }}>{JSON.stringify(out, null, 2)}</pre>}
      <details style={{ marginTop: 10 }}>
        <summary>Check someone else&apos;s attestation</summary>
        <textarea rows={5} value={paste} onChange={(e) => { setPaste(e.target.value); setRes(null); }} style={{ width: "100%" }} placeholder="Paste the JSON" />
        <button className="btn ghost" onClick={verify} disabled={!paste.trim()}>Verify</button>
        {res && <p aria-live="polite">{res}</p>}
      </details>
    </Box>
  );
}

export function LabelDesk() {
  const [a, setA] = useState("");
  const l = a.trim() ? labelAddress(a.trim()) : null;
  return (
    <Box title="Address label" sub="We label only well-known programs. We never claim to know whose wallet or exchange an address is: that needs paid data, and a wrong label can hurt someone.">
      <label htmlFor="lab" className="sr-only">Address</label>
      <input id="lab" type="text" value={a} onChange={(e) => setA(e.target.value)} placeholder="Paste an address or program id" />
      {l && <p aria-live="polite" style={{ marginTop: 8 }}>{l.known ? <strong>{l.name}</strong> : l.name}</p>}
    </Box>
  );
}

const SAFE = [
  "My recovery phrase is written on paper, never in a photo, chat or cloud note.",
  "I keep a small wallet for trying new sites and a separate one for savings.",
  "I read what my wallet says before I press approve, every time.",
  "I never connect my wallet to a link someone sent me.",
  "I know that no support person will ever ask for my recovery phrase.",
  "I have agreed a code word with my family for money requests.",
];
export function SafeChecklist() {
  const [on, setOn] = useState<boolean[]>(SAFE.map(() => false));
  useEffect(() => {
    try { const v = JSON.parse(localStorage.getItem("safaigiri.safe.v1") ?? "null"); if (Array.isArray(v) && v.length === SAFE.length) setOn(v); } catch { /* defaults */ } // eslint-disable-line react-hooks/set-state-in-effect -- load once
  }, []);
  const set = (i: number, v: boolean) => setOn((p) => { const n = p.map((x, k) => (k === i ? v : x)); localStorage.setItem("safaigiri.safe.v1", JSON.stringify(n)); return n; });
  return (
    <Box title="Safe habits" sub="Six habits that stop most losses. Tick what is true for you; it stays in this browser and earns nothing.">
      <ul style={{ listStyle: "none" }}>{SAFE.map((s, i) => <li key={s} style={{ padding: "3px 0" }}><label><input type="checkbox" checked={on[i]} onChange={(e) => set(i, e.target.checked)} /> {s}</label></li>)}</ul>
      <p className="mono muted" style={{ fontSize: 13 }}>{on.filter(Boolean).length} of {SAFE.length}</p>
    </Box>
  );
}
