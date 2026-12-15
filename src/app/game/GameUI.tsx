"use client";

import { ACHIEVEMENTS, CHAPTERS, FIELD_TYPES, LEVELS, XP_RULES, levelOf } from "@/lib/game";
import { useGame } from "./GameProvider";

export function GameModeToggle() {
  const { state, setMode } = useGame();
  const game = state.mode === "game";
  return (
    <button className="toggle" role="switch" aria-checked={game} onClick={() => setMode(game ? "quiet" : "game")} title="Quiet mode removes decoration and celebrations. All financial information stays.">
      <span className={game ? "on" : ""}>Game</span><span className={!game ? "on" : ""}>Quiet</span>
    </button>
  );
}

export function XPIndicator() {
  const { state, game, lastGain } = useGame();
  const lv = levelOf(state.xp);
  if (!game) return null;
  const pct = lv.span ? Math.round((lv.into / lv.span) * 100) : 100;
  return (
    <div className="xp" aria-label={`Level ${lv.index + 1}, ${lv.name}, ${state.xp} experience points`}>
      <span className="xp-name">{lv.name}</span>
      <span className="xp-bar" aria-hidden><i className="ghost" style={{ width: `${pct}%` }} /><i style={{ width: `${pct}%` }} /></span>
      <span className="mono xp-n">{state.xp} XP</span>
      {lastGain && <span key={lastGain.at} className="xp-pop mono" aria-hidden>+{lastGain.n}</span>}
    </div>
  );
}

export function ExpeditionProgress() {
  const { chapter, game } = useGame();
  if (!game) return null;
  return (
    <ol className="chapters" aria-label="Steps">
      {CHAPTERS.map((c, i) => (
        <li key={c} className={i === chapter ? "now" : i < chapter ? "past" : ""} aria-current={i === chapter ? "step" : undefined}>
          <span className="mono">{String(i + 1).padStart(2, "0")}</span><em>{c}</em>
        </li>
      ))}
    </ol>
  );
}

export function ChapterHeader({ n, title, blurb }: { n: number; title: string; blurb?: string }) {
  const { game } = useGame();
  if (!game) return null;
  return (
    <p className="chapter-head"><span className="mono">SEC {String(n).padStart(2, "0")}</span> {title}{blurb ? <span className="muted"> · {blurb}</span> : null}</p>
  );
}

export function AchievementToasts() {
  const { toasts, dismiss } = useGame();
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <button key={t.id} className="toast" onClick={() => dismiss(t.id)}>
          <span className="toast-icon" aria-hidden>{t.icon}</span>
          <span><strong>{t.title}</strong><br /><span className="muted">{t.body}</span></span>
        </button>
      ))}
    </div>
  );
}

/** The expedition log: every rule is visible, so nothing about progress is hidden or random. */
export function BadgeCollection() {
  const { state, reset, game } = useGame();
  if (!game) return null;
  const lv = levelOf(state.xp);
  return (
    <details className="card">
      <summary>Expedition log · {Object.keys(state.unlocked).length}/{ACHIEVEMENTS.length} badges · level {lv.index + 1}</summary>
      <p className="muted" style={{ fontSize: 14, margin: "8px 0" }}>
        XP is earned only by learning and safe steps. Selling, burning, spending and doing more transactions never earn anything. Progress lives only in this browser.
      </p>
      <ul className="badges">
        {ACHIEVEMENTS.map((a) => (
          <li key={a.id} className={state.unlocked[a.id] ? "got" : ""}>
            <span className="b-icon" aria-hidden>{a.icon}</span>
            <span><strong>{a.name}</strong> {state.unlocked[a.id] ? <span className="chip keep">earned</span> : null}<br /><span className="muted">{a.rule}</span></span>
          </li>
        ))}
      </ul>
      <details style={{ marginTop: 8 }}>
        <summary>How XP works</summary>
        <table className="plain" style={{ marginTop: 6 }}>
          <tbody>
            {Object.values(XP_RULES).filter((r) => r.xp > 0).map((r) => <tr key={r.why}><td>{r.why}</td><td className="mono">+{r.xp}{r.max > 1 ? ` (up to ${r.max}x)` : ""}</td></tr>)}
          </tbody>
        </table>
        <p className="muted" style={{ fontSize: 13, marginTop: 6 }}>Levels: {LEVELS.map((l) => `${l.name} ${l.at}`).join(" · ")}</p>
      </details>
      <button className="btn ghost" style={{ marginTop: 10 }} onClick={reset}>Reset my progress</button>
    </details>
  );
}

const FIELD_COUNT = FIELD_TYPES.filter((f) => f.xp).length;

/** One always-visible line: where you are, in numbers a newcomer can read in a second. */
export function Passport() {
  const { state, game } = useGame();
  if (!game) return null;
  const lv = levelOf(state.xp);
  const met = FIELD_TYPES.filter((f) => f.xp && state.field[f.id].seen > 0).length;
  return (
    <p className="passport mono" aria-label="Your progress">
      <span>Level {lv.index + 1}</span><span>Badges {Object.keys(state.unlocked).length}/{ACHIEVEMENTS.length}</span><span>Field guide {met}/{FIELD_COUNT}</span>
    </p>
  );
}

/** The field guide: the kinds of token you have met. Collected by reading, never by transacting. */
export function FieldGuide() {
  const { state, game } = useGame();
  if (!game) return null;
  const met = FIELD_TYPES.filter((f) => f.xp && state.field[f.id].seen > 0).length;
  return (
    <details className="card">
      <summary>Field guide · {met}/{FIELD_COUNT} kinds of token met</summary>
      <p className="muted" style={{ fontSize: 14, margin: "8px 0" }}>
        Scan a wallet or open any example token to meet new kinds. You never need to sell, burn or close anything to fill a slot.
      </p>
      <ul className="field">
        {FIELD_TYPES.map((f) => {
          const seen = state.field[f.id].seen > 0;
          return (
            <li key={f.id} className={`ft ft-${f.id}${seen ? " got" : ""}`}>
              <strong>{seen ? f.name : "???"}</strong>
              <span className="muted">{seen ? f.lesson : f.id === "empty" ? "Find an account with a zero balance." : `Meet a ${f.id} token to reveal it.`}</span>
            </li>
          );
        })}
      </ul>
    </details>
  );
}
