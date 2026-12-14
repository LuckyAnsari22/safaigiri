// Game rules for Safaigiri. Pure data and functions, no React, so the rules can be tested and shown to the user.
// Guardrails (enforced by tests): XP is never earned for selling, burning, spending or doing more transactions.
// Everything is derived from real actions in the app and stored only in this browser.

export type GameEvent =
  | "scan_done"
  | "evidence_opened"
  | "exit_slider_used"
  | "refusal_seen"
  | "jupiter_checked"
  | "practice_run"
  | "practice_run_with_close"
  | "kept_after_review"
  | "all_evidence_reviewed"
  | "receipt_viewed"
  | "field_type_found"
  | "thin_ice"
  | "frozen_read"
  | "rent_101"
  | "trail_followed";

/** XP per event. Each event can pay out up to `max` times in total. None of these is a sell, burn or spend. */
export const XP_RULES: Record<GameEvent, { xp: number; max: number; why: string }> = {
  scan_done: { xp: 20, max: 1, why: "Read a wallet" },
  evidence_opened: { xp: 5, max: 3, why: "Opened the evidence behind a verdict" },
  exit_slider_used: { xp: 10, max: 1, why: "Tried a sale size in the Liquidity Lab" },
  refusal_seen: { xp: 15, max: 1, why: "Saw a token we will not guess about" },
  jupiter_checked: { xp: 10, max: 1, why: "Checked an estimate against Jupiter" },
  practice_run: { xp: 25, max: 1, why: "Completed a practice run" },
  practice_run_with_close: { xp: 10, max: 1, why: "Practised closing empty accounts" },
  kept_after_review: { xp: 10, max: 1, why: "Chose to keep a token after reading the evidence" },
  all_evidence_reviewed: { xp: 20, max: 1, why: "Read the evidence for every token in a wallet" },
  receipt_viewed: { xp: 20, max: 1, why: "Reviewed a confirmed receipt" },
  field_type_found: { xp: 5, max: 4, why: "Met a new kind of token for your field guide" },
  thin_ice: { xp: 0, max: 1, why: "Saw a sale lose 10% or more to the market" },
  frozen_read: { xp: 0, max: 1, why: "Read the evidence on a token the issuer can freeze" },
  trail_followed: { xp: 5, max: 1, why: "Traced where a token account came from" },
  rent_101: { xp: 10, max: 1, why: "Answered the three newcomer questions about rent and burning" },
};

export const LEVELS = [
  { name: "New Explorer", at: 0 },
  { name: "Archive Scout", at: 20 },
  { name: "Market Reader", at: 40 },
  { name: "Liquidity Analyst", at: 65 },
  { name: "Safety Specialist", at: 90 },
  { name: "Wallet Archivist", at: 120 },
  { name: "Cleanup Master", at: 150 },
] as const;

export interface Achievement { id: string; name: string; rule: string; icon: string; when: (c: Record<GameEvent, number>) => boolean }

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first-discovery", name: "First Discovery", icon: "🔍", rule: "Read your first wallet.", when: (c) => c.scan_done >= 1 },
  { id: "liquidity-detective", name: "Liquidity Detective", icon: "📈", rule: "Check one estimate against a live Jupiter quote.", when: (c) => c.jupiter_checked >= 1 },
  { id: "we-dont-guess", name: "We Don't Guess", icon: "🛑", rule: "Meet a token where Safaigiri refuses to give a number, and read why.", when: (c) => c.refusal_seen >= 1 },
  { id: "safety-first", name: "Safety First", icon: "🛟", rule: "Complete a practice run before anything real.", when: (c) => c.practice_run >= 1 },
  { id: "patient-investor", name: "Patient Investor", icon: "🕰️", rule: "Read the evidence, then choose to keep a token.", when: (c) => c.kept_after_review >= 1 },
  { id: "empty-account-expert", name: "Empty Account Expert", icon: "🗄️", rule: "Practise closing empty accounts.", when: (c) => c.practice_run_with_close >= 1 },
  { id: "receipt-collector", name: "Receipt Collector", icon: "🧾", rule: "Review a confirmed on-chain receipt.", when: (c) => c.receipt_viewed >= 1 },
  { id: "thin-ice", name: "Thin Ice", icon: "🧊", rule: "See a sale size where the market takes 10% or more.", when: (c) => c.thin_ice >= 1 },
  { id: "frozen-fact", name: "Frozen Fact", icon: "❄️", rule: "Open the evidence on a token the issuer can freeze.", when: (c) => c.frozen_read >= 1 },
  { id: "field-naturalist", name: "Field Naturalist", icon: "🔭", rule: "Meet four kinds of token: healthy, thin, stuck and frozen.", when: (c) => c.field_type_found >= 4 },
  { id: "rent-reader", name: "Rent Reader", icon: "🏷️", rule: "Answer the three newcomer questions about rent and burning.", when: (c) => c.rent_101 >= 1 },
  { id: "trail-follower", name: "Trail Follower", icon: "👣", rule: "Trace where one of your token accounts came from.", when: (c) => c.trail_followed >= 1 },
  { id: "wallet-archivist", name: "Wallet Archivist", icon: "📚", rule: "Read the evidence for every token in one wallet.", when: (c) => c.all_evidence_reviewed >= 1 },
];

export const CHAPTERS = [
  "Enter the Archive", "Discover", "Liquidity Lab", "Decision Board", "Practice Room", "Final Checkpoint", "Grand Receipt",
] as const;

export interface GameState {
  mode: "game" | "quiet";
  xp: number;
  counts: Record<GameEvent, number>;
  unlocked: Record<string, number>; // achievement id -> unlock time
  field: Record<FieldType, { seen: number; firstAt: number | null }>; // counts only: never mints, symbols or amounts
}

// ---- Field guide -------------------------------------------------------------------------------------------
export type FieldType = "healthy" | "thin" | "stuck" | "frozen" | "empty";
export const FIELD_TYPES: { id: FieldType; name: string; lesson: string; xp: boolean }[] = [
  { id: "healthy", name: "Healthy", lesson: "Deep pools: you would get close to the quoted price.", xp: true },
  { id: "thin", name: "Thin", lesson: "You can sell it, but the price moves against you.", xp: true },
  { id: "stuck", name: "Stuck", lesson: "We cannot tell what this would fetch. That is not the same as worthless.", xp: true },
  { id: "frozen", name: "Frozen", lesson: "The issuer can freeze this token, so selling may fail.", xp: true },
  { id: "empty", name: "Empty", lesson: "Holds nothing. Closing it returns the account's deposit.", xp: false },
];

/** Classify one token from the engine's own output. Returns null when we cannot say (so we never mislabel). */
export function fieldType(x: { balance: number; ruleId: string; freezeAuthority?: string | null; refusal: string | null; haircut: number | null }): FieldType | null {
  if (x.balance <= 0) return "empty";
  if (x.ruleId === "KEEP_CORE") return "healthy";
  if (x.freezeAuthority === "yes" || x.refusal === "TOKEN_EXTENSION" || x.ruleId === "REVIEW_EXTENSION") return "frozen";
  if (x.refusal) return "stuck";
  if (x.haircut !== null) return x.haircut <= 0.03 ? "healthy" : "thin";
  return null;
}

export const emptyField = (): GameState["field"] =>
  ({ healthy: { seen: 0, firstAt: null }, thin: { seen: 0, firstAt: null }, stuck: { seen: 0, firstAt: null }, frozen: { seen: 0, firstAt: null }, empty: { seen: 0, firstAt: null } });

/** Record that these types were seen. Each type that is new (and counts for XP) fires `field_type_found` once. */
export function meetTypes(s: GameState, types: FieldType[], now = Date.now()): { state: GameState; gained: number; unlockedNow: Achievement[] } {
  let state = s, gained = 0;
  const unlockedNow: Achievement[] = [];
  for (const t of new Set(types)) {
    const wasNew = state.field[t].seen === 0;
    state = { ...state, field: { ...state.field, [t]: { seen: state.field[t].seen + 1, firstAt: state.field[t].firstAt ?? now } } };
    if (wasNew && FIELD_TYPES.find((f) => f.id === t)!.xp) {
      const r = applyEvent(state, "field_type_found", now);
      state = r.state; gained += r.gained; unlockedNow.push(...r.unlockedNow);
    }
  }
  return { state, gained, unlockedNow };
}

export const emptyCounts = (): Record<GameEvent, number> =>
  Object.fromEntries(Object.keys(XP_RULES).map((k) => [k, 0])) as Record<GameEvent, number>;

export const initialState = (): GameState => ({ mode: "game", xp: 0, counts: emptyCounts(), unlocked: {}, field: emptyField() });

export function levelOf(xp: number) {
  let i = 0;
  LEVELS.forEach((l, k) => { if (xp >= l.at) i = k; });
  const next = LEVELS[i + 1];
  return { index: i, name: LEVELS[i].name, next: next?.name ?? null, into: xp - LEVELS[i].at, span: next ? next.at - LEVELS[i].at : 0 };
}

/** Apply one event. Returns the new state plus anything newly unlocked, for the toast. */
export function applyEvent(s: GameState, e: GameEvent, now = Date.now()): { state: GameState; gained: number; unlockedNow: Achievement[] } {
  const rule = XP_RULES[e];
  const counts = { ...s.counts, [e]: s.counts[e] + 1 };
  const gained = s.counts[e] < rule.max ? rule.xp : 0;
  const unlocked = { ...s.unlocked };
  const unlockedNow: Achievement[] = [];
  for (const a of ACHIEVEMENTS) if (!unlocked[a.id] && a.when(counts)) { unlocked[a.id] = now; unlockedNow.push(a); }
  return { state: { ...s, xp: s.xp + gained, counts, unlocked }, gained, unlockedNow };
}

export interface TidyCounts { healthy: number; empty: number; dust: number; unknown: number }

/** Put one token account in a tidiness bucket. "unknown" is a token we refused to price: we do not know, so it is not clutter. */
export function tidyBucket(x: { balance: number; verdict: string; ruleId: string }): keyof TidyCounts {
  if (x.balance <= 0) return "empty";
  if (x.ruleId === "REVIEW_CANNOT_ESTIMATE" || x.ruleId === "REVIEW_NO_DATA") return "unknown";
  if (x.verdict === "burn") return "dust";
  return "healthy";
}

/**
 * Tidiness 0-100: how much of the wallet is clutter, as a state of the wallet. It never earns XP and is not a goal.
 *   score = round(100 * (1 - (empty + dust + 0.5 * unknown) / N)),  N = healthy + empty + dust + unknown.
 * Unknown tokens count half, so the score cannot be pushed up by destroying tokens we could not price.
 * Returns null when there is nothing to tidy. Our own score, not a CoinGecko field.
 */
export function tidinessScore(c: TidyCounts): number | null {
  const n = c.healthy + c.empty + c.dust + c.unknown;
  if (n <= 0) return null;
  const clutter = c.empty + c.dust + 0.5 * c.unknown;
  return Math.round(100 * (1 - Math.min(1, clutter / n)));
}
