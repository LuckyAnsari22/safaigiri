"use client";

// The opening scope. A reticle hops across a blizzard of tokens while red labels reject almost all of them (the rule names are
// the engine's real ones; the blizzard itself is illustrative). The moment a real request to our own API resolves it snaps onto the
// one token that survived and prints what a sale of it would return. If the request is slow or fails, it locks after 4.5 s on
// the recorded snapshot instead, so the film never hangs. Once per browser session; skipped under reduced motion.
import { useCallback, useEffect, useRef, useState } from "react";
import { useGame } from "../game/GameProvider";

const TARGET = { mint: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN", size: 5000 };
const TICKERS = ["SOL", "JUP", "BONK", "WIF", "PYTH", "JTO", "RAY", "ORCA", "NVDAX", "TSLAX", "SPYX", "PENGU", "POPCAT", "MEW", "MOTHER", "FARTCOIN", "GOAT", "MOODENG", "TRUMP", "HNT", "RENDER", "W", "KMNO", "DRIFT"];
const REASONS = ["FREEZE AUTHORITY", "$400 LIQUIDITY", "POOL TOO NEW", "94% TOP-10 HOLDERS", "NO EXIT POOL", "SELLERS RUSHING", "MINT STILL OPEN", "UNPRICEABLE"];
const MIN_LOCK = 2.6, MAX_LOCK = 4.5, END = 6.2;
const GREEN = "#19ff7a", RED = "#ff4d4d";
const MONO = "ui-monospace, Menlo, Consolas, monospace";

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const addr = (r: () => number) => Array.from({ length: 4 }, () => B58[Math.floor(r() * 58)]).join("") + "…" + Array.from({ length: 4 }, () => B58[Math.floor(r() * 58)]).join("");

interface Hit { symbol: string; exit: number; size: number; haircut: number; refused: boolean; source: string }

export default function Preloader() {
  const { game } = useGame();
  const [phase, setPhase] = useState<"off" | "on" | "out">("off");
  const [hit, setHit] = useState<Hit | null>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const live = useRef<{ hit: Hit | null }>({ hit: null });

  const finish = useCallback(() => { sessionStorage.setItem("safaigiri.booted", "1"); setPhase((p) => (p === "on" ? "out" : p)); setTimeout(() => setPhase("off"), 450); }, []);

  useEffect(() => {
    if (!game || sessionStorage.getItem("safaigiri.booted") || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time opening film, decided on the client
    setPhase("on");
    let dead = false;
    // the real call: our own API, which reads CoinGecko (or the recorded snapshot if the upstream fails)
    fetch(`/api/exit/${TARGET.mint}?size=${TARGET.size}`).then((r) => r.json()).then((j) => {
      if (dead || !j.estimateAtSize) return;
      const e = j.estimateAtSize;
      live.current.hit = { symbol: j.token?.symbol ?? "JUP", exit: e.exitValueUsd ?? 0, size: TARGET.size, haircut: e.haircut ?? 0, refused: !!e.refusal, source: j.source };
    }).catch(() => {});
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") finish(); };
    window.addEventListener("keydown", esc);
    return () => { dead = true; window.removeEventListener("keydown", esc); };
  }, [game, finish]);

  useEffect(() => {
    if (phase !== "on") return;
    const c = cv.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let W = 0, H = 0;
    const size = () => { W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size();
    window.addEventListener("resize", size);
    const R = rng(42);
    const dots = Array.from({ length: 150 }, (_, i) => ({ x: R(), y: R(), vx: (R() - 0.5) * 0.02, vy: (R() - 0.5) * 0.02, die: 0.4 + R() * 1.9, why: REASONS[i % REASONS.length], tag: i % 5 === 0 }));
    const t0 = performance.now();
    let raf = 0, lockedAt = 0, flash = 0;
    const loop = () => {
      const t = (performance.now() - t0) / 1000;
      const L = live.current;
      if (!lockedAt && ((L.hit && t >= MIN_LOCK) || t >= MAX_LOCK)) {
        lockedAt = t; flash = 1;
        if (!L.hit) L.hit = { symbol: "JUP", exit: 4964, size: 5000, haircut: 0.007, refused: false, source: "fixture" };
        setHit(L.hit);
      }
      if (t >= END) { finish(); return; }
      ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(25,255,122,0.07)"; ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      const tx = W * 0.5, ty = H * 0.36; // where the survivor sits
      ctx.font = `11px ${MONO}`;
      for (const d of dots) {
        d.x = (d.x + d.vx * 0.016 + 1) % 1; d.y = (d.y + d.vy * 0.016 + 1) % 1;
        const gone = t > d.die, age = t - d.die;
        if (gone && age > 0.9) continue;
        const px = d.x * W, py = d.y * H;
        ctx.globalAlpha = gone ? Math.max(0, 1 - age / 0.9) : 0.9;
        ctx.fillStyle = gone ? RED : GREEN;
        ctx.fillRect(px - 2, py - 2, 4, 4);
        if (gone && d.tag && age < 0.7) { ctx.fillStyle = RED; ctx.fillText(`[REJECTED: ${d.why}]`, px + 8, py + 4); }
      }
      ctx.globalAlpha = 1;
      // the reticle jumps fast between dots, then snaps to the survivor
      const hop = lockedAt ? null : dots[Math.floor(rng(Math.floor(t * 30) + 7)() * dots.length)];
      const rx = hop ? hop.x * W : tx, ry = hop ? hop.y * H : ty;
      const sz = lockedAt ? 46 - Math.min(14, (t - lockedAt) * 60) : 46;
      ctx.strokeStyle = lockedAt ? GREEN : "#7dffb0"; ctx.lineWidth = lockedAt ? 3 : 1.5;
      ctx.shadowColor = GREEN; ctx.shadowBlur = lockedAt ? 24 : 10;
      ctx.beginPath(); ctx.arc(rx, ry, sz, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.moveTo(rx + dx * (sz + 14), ry + dy * (sz + 14)); ctx.lineTo(rx + dx * (sz - 14), ry + dy * (sz - 14)); }
      ctx.stroke();
      ctx.shadowBlur = 0;
      if (lockedAt) { ctx.fillStyle = GREEN; ctx.beginPath(); ctx.arc(rx, ry, 7, 0, 6.3); ctx.fill(); }
      const tk = lockedAt ? (L.hit?.symbol ?? "JUP") : TICKERS[Math.floor(t * 40) % TICKERS.length] + "  " + addr(rng(Math.floor(t * 40)));
      ctx.fillStyle = lockedAt ? GREEN : "#b8ffd6"; ctx.font = `bold 14px ${MONO}`;
      ctx.fillText(tk, rx - 40, ry + sz + 32);
      const n = Math.floor(Math.pow(Math.min(1, t / MIN_LOCK), 2.2) * 1_000_000 + t * 400_000);
      ctx.font = `13px ${MONO}`; ctx.fillStyle = "#6fb890";
      ctx.fillText(lockedAt ? "SCAN COMPLETE" : `${n.toLocaleString("en-US")} TOKENS FILTERED`, 24, H - 54);
      if (flash > 0) { ctx.fillStyle = `rgba(200,255,225,${flash * 0.85})`; ctx.fillRect(0, 0, W, H); flash = Math.max(0, flash - 0.07); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", size); };
  }, [phase, finish]);

  if (phase === "off") return null;
  return (
    <div className={`pre${phase === "out" ? " out" : ""}`} role="status" aria-label="Loading Safaigiri">
      <canvas ref={cv} className="pre-canvas" aria-hidden />
      {hit && (
        <div className="pre-lock">
          <p className="pre-k mono">TARGET LOCKED</p>
          <p className="pre-n mono">{hit.symbol}</p>
          <p className="pre-s mono">{hit.refused ? `$${hit.size.toLocaleString("en-US")} exit refused: no buyer that deep` : `$${hit.size.toLocaleString("en-US")} sale returns $${Math.round(hit.exit).toLocaleString("en-US")} · ${(hit.haircut * 100).toFixed(1)}% lost`}</p>
          <p className="pre-src mono">{hit.source === "live" ? "live" : "recorded snapshot"} · Data by Coingecko API</p>
        </div>
      )}
      <p className="pre-note mono">illustrative: the token blizzard and rejection labels · real: the locked target</p>
      <button className="boot-skip mono" onClick={finish}>SKIP ▸</button>
    </div>
  );
}
