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
import { SceneVideo } from "./components/SceneVideo";
import { StoryReel } from "./components/StoryReel";
import { DustCheck } from "./components/DustCheck";
import { LangToggle } from "./components/Lang";
import { CountUp } from "./components/CountUp";
import { ScanSkeleton } from "./components/Skeleton";
import { TopBar } from "./components/TopBar";
import { TokenCard, rowType } from "./components/wallet/TokenCard";
import { Hero } from "./components/hero/Hero";
import { BadgeCollection, ChapterHeader, FieldGuide, Passport } from "./game/GameUI";
import { useGame } from "./game/GameProvider";

// The wallet button renders differently on server and client: load it client-side only.
const WalletMultiButton = dynamic(() => import("@solana/wallet-adapter-react-ui").then((m) => m.WalletMultiButton), { ssr: false });

const GROUPS: { v: "exit" | "close" | "burn" | "keep" | "review"; title: string; blurb: string }[] = [
  { v: "exit", title: "Exit", blurb: "A real exit exists at this size. Safaigiri does not swap for you: check the price in the Liquidity Lab, then sell in the wallet or exchange you use." },
  { v: "close", title: "Close", blurb: "Empty accounts. Closing returns their rent. Nothing is lost." },
  { v: "burn", title: "Burn", blurb: "No exit worth taking. Burning is permanent." },
  { v: "keep", title: "Keep", blurb: "Protected on purpose, with the reason: core assets, NFTs, anything worth real money." },
  { v: "review", title: "Review", blurb: "We could not decide safely: no price, a freeze power, or a hard exit. Nothing here is ever changed for you. Read the evidence." },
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

  async function scan(addr = wallet) {
    setBusy(true); setErr(null); setRes(null); reviewed.current = new Set();
    setStage("Reading token accounts and balances");
    const t = setTimeout(() => setStage("Checking liquidity token by token"), 1500); // the server does these two steps in this order
    try {
      const r = await fetch(`/api/scan?wallet=${encodeURIComponent(addr.trim())}`);
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "Scan failed");
      setRes(j);
      award("scan_done");
      meet((j.rows as ScanResult["rows"]).map((r) => fieldType(rowType(r))).filter((t): t is FieldType => t !== null));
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

      <Passport />

      <section className="stage">
      <SceneVideo name="ambient-landscape" label="Illustration: layered green paper hills with soft glowing discs falling" rounded={false} />
      <ChapterHeader n={1} title="Enter the Archive" blurb="paste a wallet and Dusty starts exploring it" />
      <h1>Know what you <em>own</em>. Know what it is <em>worth</em>. Know what you can <em>safely do</em>.</h1>
      <p className="muted" style={{ maxWidth: 560 }}>
        A wallet shows a balance, not whether you can sell it, where it came from, or what it costs to keep. Paste a Solana wallet address and every token gets a verdict
        (keep, exit, close, burn or review) with the evidence behind it. Reading a wallet needs no signing, and we never hold your keys.
      </p>
      <p className="mono muted" style={{ fontSize: 13, margin: "4px 0 0" }}>Paste karo. Bhaav dekho. Safai karo.</p>
      <p style={{ marginTop: 12 }}><a href="#how" className="btn ghost" style={{ textDecoration: "none", display: "inline-block" }}>See how it works</a></p>
      </section>

      <Rent101 />
      <p className="muted" style={{ fontSize: 14, marginTop: 8 }}>Check a past receipt on the chain: <Link href="/verify">receipt check</Link>. Extra tools (scam and privacy checks, file sealing): <Link href="/chowk">Safai Chowk</Link>.</p>

      <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 280px" }}>
          <label htmlFor="addr" className="sr-only">Wallet address</label>
          <input id="addr" type="text" value={wallet} onChange={(e) => setWallet(e.target.value)} placeholder="Paste a wallet address" onKeyDown={(e) => e.key === "Enter" && !busy && scan()} />
        </div>
        <button className="btn" onClick={() => scan()} disabled={busy || !wallet.trim()}>{busy ? "Reading…" : "Audit my wallet"}</button>
        {publicKey && wallet !== publicKey.toBase58() && <button className="btn ghost" onClick={() => setWallet(publicKey.toBase58())}>Use my wallet</button>}
        {example && <button className="btn ghost" onClick={() => { setWallet(example); scan(example); }}>Try an example</button>}
      </div>
      <p className="muted" style={{ marginTop: 10, fontSize: 14 }}>
        Or check one token: {EXAMPLE_TOKENS.map(([n, m]) => <Link key={m} href={`/token/${m}`} style={{ marginRight: 10 }}>{n}</Link>)}
      </p>
      <div style={{ marginTop: 14 }}><Hero /></div>
      {busy && <><p className="mono muted" aria-live="polite" style={{ marginTop: 12 }}>{stage}…</p><ScanSkeleton /></>}
      {err && <p className="err" role="alert" style={{ marginTop: 12 }}>{err}</p>}

      {res && (
        <section style={{ marginTop: 24 }}>
          {res.source === "fixture" && <p className="warn">Recorded snapshot from {new Date(res.scannedAt).toLocaleString()}. Live data needs an API key.</p>}
          <ChapterHeader n={2} title="Discover your collection" blurb={`${res.rows.length} specimens found`} />
          <div className="card">
            <div style={{ float: "right" }}><LangToggle /></div>
            <p className="muted" style={{ fontSize: 14 }}>Dust budget</p>
            <p className="big"><CountUp value={res.summary.reclaimableLamports / 1e9} /> SOL</p>
            <p>
              is locked in token accounts that sell, close or burn would free. {res.summary.byVerdict.exit > 0 && <>About <strong className="mono">{money(res.summary.estSellUsd)}</strong> of tokens have a real exit. </>}
              {res.summary.refused > 0 && <>{res.summary.refused} token{res.summary.refused === 1 ? "" : "s"} we will not guess about.</>}
            </p>
            <p className="mono" style={{ marginTop: 6 }}>
              Tidiness <strong>{tidy.score === null ? "n/a" : `${tidy.score}/100`}</strong> <span className="muted" style={{ fontSize: 12 }}>(Safaigiri&apos;s own score, a snapshot of this wallet)</span>
            </p>
            <details style={{ fontSize: 13 }}>
              <summary>How this is worked out</summary>
              <p className="mono" style={{ margin: "6px 0 2px" }}>healthy {tidy.c.healthy} · empty {tidy.c.empty} · small or unsellable {tidy.c.dust} · we will not guess {tidy.c.unknown}</p>
              <p className="mono muted" style={{ margin: "0 0 4px" }}>score = 100 × (1 − (empty + small + ½ × unguessed) ÷ all tokens)</p>
              <p className="muted" style={{ margin: 0 }}>Tokens we will not guess about count half, because we do not know they are clutter. A tidy wallet is not a better wallet: keeping tokens is fine, the score earns no XP, and new spam airdrops can lower it through no fault of yours.</p>
            </details>
            <p className="muted mono" style={{ fontSize: 12 }}>rent read from each account on chain · {res.summary.total} tokens · <Attribution /></p>
          </div>

          {GROUPS.map((g) => {
            const rows = res.rows.filter((r) => r.decision.verdict === g.v);
            if (!rows.length) return null;
            return (
              <div key={g.v} className="card">
                <h2>{g.title} <span className="muted mono" style={{ fontWeight: 400 }}>({rows.length})</span></h2>
                <p className="muted" style={{ fontSize: 14 }}>{g.blurb}</p>
                {rows.map((r, i) => <TokenCard key={r.holding.address} r={r} index={i} onEvidence={evidence} asOf={res.scannedAt} source={res.source} wallet={res.wallet} />)}
              </div>
            );
          })}

          <DustCheck res={res} />
          <Cleanup key={res.scannedAt} res={res} />
        </section>
      )}

      <StoryReel />

      <div style={{ marginTop: 24, display: "grid", gap: 12 }}><FieldGuide /><BadgeCollection /></div>

      <p className="footer">
        <Attribution /> · Market data provided by <a href="https://www.coingecko.com/en/api">CoinGecko</a>; on-chain pool data provided by <a href="https://www.geckoterminal.com">GeckoTerminal</a>.
        Verdicts, estimates, scores and labels are Safaigiri&apos;s own, not CoinGecko fields. Quotes from Jupiter are indicative. Not affiliated with CoinGecko, Jupiter or Solana Foundation.{" "}
        <Link href="/validation">How accurate are the estimates?</Link>
      </p>
    </main>
  );
}
