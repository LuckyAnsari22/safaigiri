"use client";

// The game HUD: boot sequence, neon cursor, a bottom dock that opens Missions / Badges / Field guide / Settings, a sound bridge,
// a terminal-style scan readout and a health bar with a damage ghost. Everything is derived from the real game state in
// lib/game.ts; nothing here is random, nothing is sent anywhere, and Quiet mode removes all of it except the content.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ACHIEVEMENTS, FIELD_TYPES, LEVELS, levelOf, type GameEvent } from "@/lib/game";
import { setPref, usePrefs } from "@/lib/hudprefs";
import { sfx } from "@/lib/sfx";
import { useGame } from "../../game/GameProvider";

const TOKEN_LAB = "/token/A3H3i6NApqJhuW17dXV6jdfKcJPmrRdz9dyAufWBXqnD";
type Go = { kind: "sample" } | { kind: "scroll"; target: string } | { kind: "link"; href: string };
interface Quest { file: string; text: string; ev: GameEvent; go: Go; goLabel: string }

const QUESTS: Quest[] = [
  { file: "SCAN_WALLET.exe", text: "Read a wallet. Paste an address, or play the built-in sample.", ev: "scan_done", go: { kind: "sample" }, goLabel: "PLAY SAMPLE" },
  { file: "READ_EVIDENCE.log", text: "Open “Why this verdict?” on any card.", ev: "evidence_opened", go: { kind: "sample" }, goLabel: "PLAY SAMPLE" },
  { file: "WE_DONT_GUESS.dat", text: "Meet a token we refuse to price, and read why.", ev: "refusal_seen", go: { kind: "sample" }, goLabel: "PLAY SAMPLE" },
  { file: "PRICE_MOVER.lab", text: "Drag the size slider in the Liquidity Lab.", ev: "exit_slider_used", go: { kind: "link", href: TOKEN_LAB }, goLabel: "OPEN LAB" },
  { file: "SECOND_OPINION.api", text: "Check an estimate against a Jupiter quote.", ev: "jupiter_checked", go: { kind: "link", href: TOKEN_LAB }, goLabel: "OPEN LAB" },
  { file: "PRACTICE_RUN.sim", text: "Rehearse a cleanup. Nothing is signed.", ev: "practice_run", go: { kind: "sample" }, goLabel: "PLAY SAMPLE" },
  { file: "KEEP_IS_A_WIN.cfg", text: "Untick a token in the Decision Board and keep it.", ev: "kept_after_review", go: { kind: "sample" }, goLabel: "PLAY SAMPLE" },
  { file: "RENT_101.edu", text: "Answer the three newcomer questions.", ev: "rent_101", go: { kind: "scroll", target: "#rent101" }, goLabel: "JUMP THERE" },
];

const RARITY = ["common", "uncommon", "rare", "epic", "legendary"] as const;
const rarityOf = (i: number) => RARITY[Math.min(4, Math.floor((i * 5) / ACHIEVEMENTS.length))];

type Tab = "missions" | "badges" | "field" | "settings";
const TABS: { id: Tab; label: string }[] = [
  { id: "missions", label: "MISSIONS" }, { id: "badges", label: "BADGES" }, { id: "field", label: "FIELD" }, { id: "settings", label: "SETTINGS" },
];

export const openHud = (tab: Tab = "missions") => window.dispatchEvent(new CustomEvent("safaigiri:hud", { detail: tab }));
export const playSampleEvent = () => window.dispatchEvent(new Event("safaigiri:sample"));

/** A bar with a "damage ghost": a lighter layer that drains slowly behind the real fill. */
export function GhostBar({ label, value, caption }: { label: string; value: number; caption?: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="hp" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={v}>
      <div className="hp-head mono"><span>{label}</span><span>{v}/100</span></div>
      <div className="hp-bar"><i className="hp-ghost" style={{ ["--to" as string]: `${v}%` }} /><i className="hp-fill" style={{ width: `${v}%` }} /></div>
      {caption && <p className="hp-cap mono">{caption}</p>}
    </div>
  );
}

/** What the scan is doing, as terminal lines. The text mirrors the real stage the page reports. */
export function ScanTerminal({ stage }: { stage: string }) {
  return (
    <div className="term" role="status" aria-live="polite">
      <p className="mono"><span className="term-prompt">&gt;</span> connecting to {process.env.NEXT_PUBLIC_CLUSTER === "mainnet-beta" ? "mainnet" : "devnet"} node ... <b>ok</b></p>
      <p className="mono"><span className="term-prompt">&gt;</span> {stage} <span className="term-cursor" aria-hidden>█</span></p>
      <div className="term-bar" aria-hidden><i /></div>
    </div>
  );
}

export function NeonCursor() {
  const { game } = useGame();
  const prefs = usePrefs();
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [fine, setFine] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the device's pointer type once, on the client
  useEffect(() => { setFine(window.matchMedia("(pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  const on = fine && game && prefs.cursor;

  useEffect(() => {
    if (!on) return;
    let x = -100, y = -100, rx = -100, ry = -100, raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      if (dot.current) dot.current.style.transform = `translate(${x}px, ${y}px)`;
      const hot = !!(e.target as Element).closest?.("a, button, summary, input, label, [role=switch], .deck-thumb");
      ring.current?.classList.toggle("hot", hot);
    };
    const loop = () => { rx += (x - rx) * 0.18; ry += (y - ry) * 0.18; if (ring.current) ring.current.style.transform = `translate(${rx}px, ${ry}px)`; raf = requestAnimationFrame(loop); };
    window.addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => { window.removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, [on]);

  if (!on) return null;
  return <><div ref={ring} className="neon-ring" aria-hidden="true" /><div ref={dot} className="neon-dot" aria-hidden="true" /></>;
}

/** Plays the UI blips (only if the user switched sound on in the HUD). */
export function SfxBridge() {
  const { lastGain, toasts } = useGame();
  const seen = useRef(0);
  useEffect(() => {
    let last: Element | null = null;
    const over = (e: PointerEvent) => { const t = (e.target as Element).closest?.("button, a, summary, .deck-thumb") ?? null; if (t && t !== last) sfx("hover"); last = t; };
    const click = (e: MouseEvent) => { if ((e.target as Element).closest?.("button, a, summary")) sfx("click"); };
    document.addEventListener("pointerover", over, { passive: true });
    document.addEventListener("click", click, { passive: true });
    return () => { document.removeEventListener("pointerover", over); document.removeEventListener("click", click); };
  }, []);
  useEffect(() => { if (lastGain) sfx("xp"); }, [lastGain]);
  useEffect(() => { if (toasts.length > seen.current) sfx("success"); seen.current = toasts.length; }, [toasts.length]);
  return null;
}

/** "OBJECTIVES ●●○○ 2/8" with the next file to unlock. Opens the Missions panel. */
export function Objectives() {
  const { state, game } = useGame();
  if (!game) return null;
  const done = QUESTS.filter((q) => state.counts[q.ev] > 0).length;
  const next = QUESTS.find((q) => state.counts[q.ev] === 0);
  return (
    <button className="objectives mono" onClick={() => openHud("missions")} aria-label={`Objectives: ${done} of ${QUESTS.length} complete. Open the mission log.`}>
      <span className="obj-label">OBJECTIVES</span>
      <span className="obj-dots" aria-hidden>{QUESTS.map((q) => <i key={q.file} className={state.counts[q.ev] > 0 ? "on" : ""} />)}</span>
      <span>{done}/{QUESTS.length}</span>
      <span className="obj-next">{next ? `NEXT ▸ ${next.file}` : "ALL CLEAR ★"}</span>
    </button>
  );
}

function Toggle({ label, hint, on, onChange }: { label: string; hint: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="set-row">
      <div><strong>{label}</strong><span className="mono">{hint}</span></div>
      <button className={`hud-switch${on ? " on" : ""}`} role="switch" aria-checked={on} aria-label={label} onClick={() => { onChange(!on); sfx("toggle"); }}><i /></button>
    </div>
  );
}

export function HudDock() {
  const { state, game, setMode, reset } = useGame();
  const prefs = usePrefs();
  const router = useRouter();
  const [tab, setTab] = useState<Tab | null>(null);
  const [sure, setSure] = useState(false);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const open = (e: Event) => setTab((e as CustomEvent<Tab>).detail ?? "missions");
    window.addEventListener("safaigiri:hud", open);
    return () => window.removeEventListener("safaigiri:hud", open);
  }, []);
  useEffect(() => {
    if (!tab) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setTab(null); };
    document.addEventListener("keydown", key);
    closeBtn.current?.focus();
    return () => document.removeEventListener("keydown", key);
  }, [tab]);

  if (!game) return null;
  const lv = levelOf(state.xp);
  const pct = lv.span ? Math.round((lv.into / lv.span) * 100) : 100;
  const questsDone = QUESTS.filter((q) => state.counts[q.ev] > 0).length;
  const badges = Object.keys(state.unlocked).length;
  const met = FIELD_TYPES.filter((f) => f.xp && state.field[f.id].seen > 0).length;
  const close = () => { setTab(null); setSure(false); };

  function go(g: Go) {
    close();
    if (g.kind === "scroll") document.querySelector(g.target)?.scrollIntoView({ behavior: "smooth", block: "center" });
    else if (g.kind === "link") router.push(g.href);
    else if (window.location.pathname === "/") playSampleEvent(); // read at click time: usePathname() in the root layout would block prerendering
    else router.push("/?sample=1");
  }

  return (
    <>
      <nav className="dock" aria-label="Game HUD">
        <button onClick={() => setTab("missions")}><span aria-hidden>◆</span> MISSIONS <b>{questsDone}/{QUESTS.length}</b></button>
        <button onClick={() => setTab("badges")}><span aria-hidden>▣</span> BADGES <b>{badges}/{ACHIEVEMENTS.length}</b></button>
        <button onClick={() => setTab("field")}><span aria-hidden>⌖</span> FIELD <b>{met}/{FIELD_TYPES.filter((f) => f.xp).length}</b></button>
        <button onClick={() => { setPref("sfx", !prefs.sfx); sfx("toggle"); }} aria-pressed={prefs.sfx} title="Sound on or off"><span aria-hidden>{prefs.sfx ? "♪" : "✕"}</span> SOUND <b>{prefs.sfx ? "ON" : "OFF"}</b></button>
        <button onClick={() => setTab("settings")}><span aria-hidden>⚙</span> SET</button>
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to top">▲</button>
      </nav>

      {tab && (
        <div className="hud-scrim" onClick={close}>
          <section className="hud-panel" role="dialog" aria-modal="true" aria-label="Game HUD" onClick={(e) => e.stopPropagation()}>
            <header className="hud-head">
              <span className="hud-title">{"//"} ARCHIVE HUD</span>
              <button ref={closeBtn} className="hud-x" onClick={close} aria-label="Close the HUD">✕</button>
            </header>
            <div className="hud-lv mono">
              <span>LV {lv.index + 1} · {lv.name.toUpperCase()}</span>
              <div className="hp-bar"><i className="hp-fill" style={{ width: `${pct}%` }} /></div>
              <span>{state.xp} XP{LEVELS[lv.index + 1] ? ` / ${LEVELS[lv.index + 1].at}` : " · MAX"}</span>
            </div>
            <div className="hud-tabs" role="tablist">
              {TABS.map((t) => <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? "on" : ""} onClick={() => setTab(t.id)}>{t.label}</button>)}
            </div>

            <div className="hud-body">
              {tab === "missions" && (
                <ul className="quests">
                  <li className="quest-brief mono">MISSION BRIEF · {questsDone}/{QUESTS.length} FILES UNLOCKED. XP is only for learning: never for selling, burning or spending.</li>
                  {QUESTS.map((q) => {
                    const ok = state.counts[q.ev] > 0;
                    return (
                      <li key={q.file} className={`quest${ok ? " done" : ""}`}>
                        <span className="q-state mono">{ok ? "[ DONE ]" : "[ LOCKED ]"}</span>
                        <div><strong className="mono">{q.file}</strong><span>{q.text}</span></div>
                        {!ok && (q.go.kind === "link"
                          ? <Link className="hud-go" href={q.go.href} onClick={close}>{q.goLabel}</Link>
                          : <button className="hud-go" onClick={() => go(q.go)}>{q.goLabel}</button>)}
                      </li>
                    );
                  })}
                </ul>
              )}

              {tab === "badges" && (
                <ul className="loot">
                  {ACHIEVEMENTS.map((a, i) => {
                    const got = !!state.unlocked[a.id];
                    return (
                      <li key={a.id} className={`loot-item r-${rarityOf(i)}${got ? " got" : ""}`} title={a.rule}>
                        <span className="loot-icon" aria-hidden>{got ? a.icon : "?"}</span>
                        <strong>{got ? a.name : "LOCKED"}</strong>
                        <span className="loot-rule">{a.rule}</span>
                        <em className="mono">{rarityOf(i).toUpperCase()}</em>
                      </li>
                    );
                  })}
                </ul>
              )}

              {tab === "field" && (
                <ul className="loot field-loot">
                  {FIELD_TYPES.map((f) => {
                    const seen = state.field[f.id].seen > 0;
                    return (
                      <li key={f.id} className={`loot-item r-${seen ? "uncommon" : "common"}${seen ? " got" : ""}`}>
                        <span className="loot-icon" aria-hidden>{seen ? "◉" : "?"}</span>
                        <strong>{seen ? f.name : "???"}</strong>
                        <span className="loot-rule">{seen ? f.lesson : "Scan a wallet, or play the sample, to meet this kind."}</span>
                      </li>
                    );
                  })}
                </ul>
              )}

              {tab === "settings" && (
                <div className="settings">
                  <Toggle label="Sound blips" hint="UI sounds. Off until you switch it on." on={prefs.sfx} onChange={(v) => setPref("sfx", v)} />
                  <Toggle label="Neon cursor" hint="Dot and ring that follow the pointer." on={prefs.cursor} onChange={(v) => setPref("cursor", v)} />
                  <Toggle label="3D background" hint="Moving green shapes behind the page." on={prefs.bg3d} onChange={(v) => setPref("bg3d", v)} />
                  <Toggle label="Quiet mode" hint="Removes decoration and motion. Every number stays." on={false} onChange={() => { setMode("quiet"); close(); }} />
                  <div className="set-actions">
                    <button className="hud-go" onClick={() => { sessionStorage.removeItem("safaigiri.booted"); window.location.reload(); }}>REPLAY BOOT</button>
                    {!sure
                      ? <button className="hud-go danger" onClick={() => setSure(true)}>RESET PROGRESS</button>
                      : <button className="hud-go danger" onClick={() => { reset(); setSure(false); }}>YES, ERASE MY XP AND BADGES</button>}
                  </div>
                  <p className="mono set-note">Progress lives only in this browser. XP is a learning meter, not a token.</p>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </>
  );
}
