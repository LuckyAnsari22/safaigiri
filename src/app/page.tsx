"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import dynamic from "next/dynamic";
import type { ScanResult } from "@/lib/scan";
import { fieldType, tidinessScore, tidyBucket, type FieldType, type TidyCounts } from "@/lib/game";
import { Cleanup } from "./cleanup";
import { Attribution } from "./components/Attribution";
import { Rent101 } from "./components/Rent101";
import { StoryReel } from "./components/StoryReel";
import { VideoDeck } from "./components/VideoDeck";
import { DustCheck } from "./components/DustCheck";
import { LangToggle } from "./components/Lang";
import { CountUp } from "./components/CountUp";
import { ScanSkeleton } from "./components/Skeleton";
import { TopBar } from "./components/TopBar";
import { TokenCard, rowType } from "./components/wallet/TokenCard";
import { Hero } from "./components/hero/Hero";
import { BadgeCollection, ChapterHeader, FieldGuide, Passport } from "./game/GameUI";
import { useGame } from "./game/GameProvider";
import { GhostBar, Objectives, ScanTerminal } from "./components/hud/Hud";
import { sampleScan } from "@/lib/sample";
import { SpotTheTrap } from "./components/SpotTheTrap";
import { WalletRecord } from "./components/WalletRecord";
import { SceneVideo } from "./components/SceneVideo";

// The wallet button renders differently on server and client: load it client-side only.
const WalletMultiButton = dynamic(() => import("@solana/wallet-adapter-react-ui").then((m) => m.WalletMultiButton), { ssr: false });

const GROUPS: { v: "exit" | "close" | "burn" | "keep" | "review"; title: string; blurb: string }[] = [
  { v: "exit", title: "Sell", blurb: "A buyer exists at this size." },
  { v: "close", title: "Close", blurb: "Empty. Closing returns the rent." },
  { v: "burn", title: "Burn", blurb: "No buyer worth the fee. Permanent, so it asks twice." },
  { v: "keep", title: "Keep", blurb: "Left alone on purpose." },
  { v: "review", title: "Look closer", blurb: "Not safe to call. We never touch these." },
];
const money = (n: number | null) => (n === null ? "unpriced" : n < 100 ? `$${n.toFixed(2)}` : `$${Math.round(n).toLocaleString("en-US")}`);
const example = process.env.NEXT_PUBLIC_EXAMPLE_WALLET;
const EXAMPLE_TOKENS = [
  ["JUP", "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN"],
  ["BONK", "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263"],
  ["Small cap", "A3H3i6NApqJhuW17dXV6jdfKcJPmrRdz9dyAufWBXqnD"],
  ["Day-old pool", "NV2RYH954cTJ3ckFUpvfqaQXU4ARqqDH3562nFSpump"],
];

export default function Home() {
  const { publicKey } = useWallet();
  const { award, meet, setChapter, setScene } = useGame();
  const [wallet, setWallet] = useState("");
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [res, setRes] = useState<ScanResult | null>(null);
  const reviewed = useRef<Set<string>>(new Set());

  useEffect(() => { setChapter(res ? 1 : 0); }, [res, setChapter]);
  // Dusty and the jar follow real events: reading -> thinking, found accounts -> discovery (not a claim they are worthless), failure -> concern
  useEffect(() => {
    if (busy) setScene({ dusty: "thinking", jar: "idle" });
    else if (err) setScene({ dusty: "warning", jar: "idle" });
    else if (res && res.rows.length > 0) setScene({ dusty: "discovery", jar: "discovery" });
    else setScene({ dusty: "idle", jar: "idle" });
  }, [busy, err, res, setScene]);

  function accept(j: ScanResult) {
    setRes(j);
    award("scan_done");
    meet(j.rows.map((r) => fieldType(rowType(r))).filter((t): t is FieldType => t !== null));
    setTimeout(() => document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" }), 250);
  }

  /** The built-in simulated wallet: every control works with no wallet, no network and no key. */
  function playSample() {
    setErr(null); setBusy(false); reviewed.current = new Set();
    accept(sampleScan());
  }
  const playRef = useRef(playSample);
  useEffect(() => { playRef.current = playSample; });
  useEffect(() => {
    const on = () => playRef.current();
    window.addEventListener("safaigiri:sample", on);
    if (new URLSearchParams(window.location.search).get("sample")) { on(); window.history.replaceState(null, "", "/"); }
    return () => window.removeEventListener("safaigiri:sample", on);
  }, []);

  async function paste() {
    try { const t = (await navigator.clipboard.readText()).trim(); if (t) { setWallet(t); setErr(null); } else setErr("Your clipboard is empty. Copy a wallet address first."); }
    catch { setErr("The browser blocked clipboard access. Paste with Ctrl+V into the box instead."); }
  }

  async function scan(addr = wallet) {
    if (!addr.trim()) { setErr("Paste a wallet address first, or tap “Play sample wallet” to try everything with no wallet."); return; }
    setBusy(true); setErr(null); setRes(null); reviewed.current = new Set();
    setStage("Reading token accounts and balances");
    const t = setTimeout(() => setStage("Checking liquidity token by token"), 1500); // the server does these two steps in this order
    try {
      const r = await fetch(`/api/scan?wallet=${encodeURIComponent(addr.trim())}`);
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "Scan failed");
      accept(j);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "We could not reach the price service. Nothing was changed. Try again.");
    } finally {
      clearTimeout(t);
      setBusy(false);
    }
  }

  function evidence(addr: string) {
    reviewed.current.add(addr);
    if (res && reviewed.current.size >= res.rows.length && res.rows.length >= 2) award("all_evidence_reviewed");
  }

  const tidy = (() => {
    const c: TidyCounts = { healthy: 0, empty: 0, dust: 0, unknown: 0 };
    res?.rows.forEach((r) => { c[tidyBucket({ balance: r.holding.balance, verdict: r.decision.verdict, ruleId: r.decision.ruleId })]++; });
    return { c, score: tidinessScore(c) };
  })();

  return (
    <main className="wrap" id="main">
      <TopBar right={<WalletMultiButton />} />
      <hr className="tear" />

      <section className="front">
        <div className="front-copy">
          <p className="kicker mono"><i className="live-dot" aria-hidden /> solana wallet audit</p>
          <h1 className="glitch" data-text="Can you actually sell it?">Can you actually <em>sell it?</em></h1>
          <p className="lede">Every token, priced by what a sale really returns.</p>

          <div className="slip">
            <label htmlFor="addr" className="slip-label mono">wallet</label>
            <input id="addr" type="text" value={wallet} onChange={(e) => setWallet(e.target.value)} placeholder="paste an address" autoComplete="off" spellCheck={false} onKeyDown={(e) => e.key === "Enter" && !busy && scan()} />
            <div className="slip-actions">
              <button className="btn" onClick={() => scan()} disabled={busy}>{busy ? "scanning…" : "Scan wallet"}</button>
              <button className="btn go" onClick={playSample} disabled={busy}>Play sample</button>
              <button className="btn ghost" onClick={paste} disabled={busy}>Paste</button>
              {publicKey && wallet !== publicKey.toBase58() && <button className="btn ghost" onClick={() => setWallet(publicKey.toBase58())}>Use mine</button>}
              {example && <button className="btn ghost" onClick={() => { setWallet(example); scan(example); }}>Example</button>}
            </div>
          </div>

          <ul className="pills mono" aria-label="Guarantees"><li>read-only</li><li>no keys</li><li>practice first</li></ul>
          <p className="mono" style={{ margin: "10px 0 0", fontSize: 14 }}>No wallet handy? <Link href="/scout" style={{ fontWeight: 700 }}>See live hype vs reality →</Link> · <Link href="/demo" style={{ fontWeight: 700 }}>Run the 6 demo cases →</Link></p>
          <p className="one-token mono">tokens: {EXAMPLE_TOKENS.map(([n, m]) => <Link key={m} href={`/token/${m}`}>{n}</Link>)}</p>
        </div>

        <div className="front-video" aria-hidden="true">
          <SceneVideo name="ambient-landscape" label="Illustration: paper hills at dusk" />
          <span className="fv-tag mono">illustration</span>
        </div>
      </section>

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[0, 1].map((k) => <span key={k}><b>LIVE</b> scan<em>◆</em>verdict<em>◆</em>practice<em>◆</em>sign<em>◆</em>receipt<em>◆</em></span>)}
        </div>
      </div>
      <div className="hero-slot"><Hero /></div>
      {busy && <><ScanTerminal stage={stage} /><ScanSkeleton /></>}
      {err && <p className="err" role="alert" style={{ marginTop: 12 }}>{err}</p>}

      {res && (
        <section id="results" style={{ marginTop: 24, scrollMarginTop: 16 }}>
          {res.cluster === "devnet" && <p className="ok">Test network: no market, no prices. Test SOL only.</p>}
          {res.source === "sample" && <p className="warn"><strong className="mono">SIMULATED</strong> Made-up wallet, real rules. Nothing on chain; signing is off.</p>}
          {res.source === "fixture" && <p className="warn">Recorded snapshot from {new Date(res.scannedAt).toLocaleString()}. Live data needs an API key.</p>}
          {((res.summary.marketDataSkipped ?? 0) > 0 || (res.summary.marketDataFailed ?? 0) > 0) && <p className="warn" role="status">{(res.summary.marketDataFailed ?? 0) > 0 && `Market lookup failed for ${res.summary.marketDataFailed} eligible tokens. `}{(res.summary.marketDataSkipped ?? 0) > 0 && `The 80-token lookup cap left ${res.summary.marketDataSkipped} eligible tokens unpriced. `}Affected tokens remain untouched.</p>}
          <ChapterHeader n={2} title="Scan result" blurb={`${res.rows.length} tokens`} />
          <div className="card">
            <div style={{ float: "right" }}><LangToggle /></div>
            {tidy.score !== null && <GhostBar label="Wallet health" value={tidy.score} />}
            <div className="tiles">
              <div className="tile"><span className="tile-k mono">rent locked</span><span className="tile-v"><CountUp value={res.summary.reclaimableLamports / 1e9} /> <small>SOL</small></span></div>
              <div className="tile"><span className="tile-k mono">has a buyer</span><span className="tile-v">{money(res.summary.estSellUsd)}</span></div>
              <div className="tile"><span className="tile-k mono">won&apos;t price</span><span className="tile-v">{res.summary.refused}<small> tokens</small></span></div>
              <div className="tile"><span className="tile-k mono">tidiness</span><span className="tile-v">{tidy.score === null ? "n/a" : tidy.score}<small>/100</small></span></div>
            </div>
            <details style={{ fontSize: 13 }}>
              <summary>how the score works</summary>
              <p className="mono" style={{ margin: "6px 0 2px" }}>healthy {tidy.c.healthy} · empty {tidy.c.empty} · small or unsellable {tidy.c.dust} · we will not guess {tidy.c.unknown}</p>
              <p className="mono muted" style={{ margin: "0 0 4px" }}>score = 100 × (1 − (empty + small + ½ × unguessed) ÷ all tokens)</p>
              <p className="muted" style={{ margin: 0 }}>Tokens we will not guess about count half, because we do not know they are clutter. A tidy wallet is not a better wallet: keeping tokens is fine, the score earns no XP, and new spam airdrops can lower it through no fault of yours.</p>
            </details>
            <p className="muted mono" style={{ fontSize: 12 }}>rent read from each account on chain · {res.summary.total} tokens · {res.source === "sample" ? "made-up sample, no live data" : <Attribution />}</p>
          </div>

          {res.source === "live" && res.wallet && <WalletRecord wallet={res.wallet} />}

          {GROUPS.map((g) => {
            const rows = res.rows.filter((r) => r.decision.verdict === g.v);
            if (!rows.length) return null;
            return (
              <div key={g.v} className={`card group-${g.v}`}>
                <h2>{g.title} <span className="muted mono" style={{ fontWeight: 400 }}>({rows.length})</span></h2>
                <p className="muted" style={{ fontSize: 14 }}>{g.blurb}</p>
                {rows.map((r, i) => <TokenCard key={r.holding.address} r={r} index={i} onEvidence={evidence} asOf={res.scannedAt} source={res.source} wallet={res.source === "sample" ? undefined : res.wallet} />)}
              </div>
            );
          })}

          {res.source !== "sample" && <DustCheck res={res} />}
          <Cleanup key={res.scannedAt} res={res} />
        </section>
      )}

      <StoryReel />
      <SpotTheTrap />
      <VideoDeck />
      <Rent101 />
      <Passport />
      <Objectives />
      <p className="more-links"><Link href="/verify">Check a receipt</Link> · <Link href="/chowk">Safai Chowk</Link> · <Link href="/demo">Demo</Link></p>

      <div className="two-up"><FieldGuide /><BadgeCollection /></div>

      <footer className="footer">
        <Attribution /> <span className="mono">·</span> pool data from <a href="https://www.geckoterminal.com">GeckoTerminal</a> <span className="mono">·</span> <Link href="/validation">how accurate are the estimates?</Link>
        <details><summary>fine print</summary><p>Verdicts and estimates are ours, not CoinGecko fields. Not affiliated with CoinGecko, Jupiter or Solana Foundation.</p></details>
      </footer>
    </main>
  );
}
