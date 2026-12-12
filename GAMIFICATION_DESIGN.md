# Safaigiri gamification layer: design

Goal: make the app fun and build understanding, without pushing anyone toward a risky action.
Status key: **BUILT** = already in the repo (`src/lib/game.ts`, `src/app/game/*`), **NEW** = this design.

## 0. Guardrails (each one is testable)

| # | Rule | How it is enforced |
|---|---|---|
| G1 | No XP, badge progress or streak for burning, selling, closing-for-count or spending more | `XP_RULES` has no event for a real transaction. A unit test fails if an event name contains `burn`, `sell`, `close_done`, `tx` or `spend`. **BUILT** (extend the test) |
| G2 | No gambling mechanics | No randomness anywhere in the game code. Test: `game.ts` and quest code never import or call `Math.random`. Every reward is a pure function of counted events |
| G3 | No token, points-for-money or airdrop promise | XP has no export, no balance, no redeem path. Copy says "XP is a learning meter. It is not a token and cannot be redeemed." |
| G4 | No leaderboard exposing wallets | There is no leaderboard. Nothing is sent to a server. The share card contains level and counts only |
| G5 | No fake urgency | No countdowns, no daily reset, no "streak", no "expires". Quests are untimed and permanent |
| G6 | Real data only, browser only | Progress is derived from app events and the engine's output. Stored in `localStorage` under one key. No cookies, no network calls for game state |
| G7 | One-click reset | "Reset my progress" button **BUILT**. Version-bump the key on schema change |
| G8 | Celebration never precedes confirmation | The success moment fires only from the `confirmed` state of a real transaction, never from "submitted" or from a practice run |
| G9 | Quiet mode keeps every number and control | **BUILT** |

## 1. Research: what to copy and what to refuse

| Product | What it does well | What we take | What we refuse | Source |
|---|---|---|---|---|
| Duolingo | XP, leagues and streaks drive engagement, but a qualitative study found users farm easy exercises for XP and chase the meter over learning | Cap every XP event (each pays out once or a few times) so repeating easy actions earns nothing | Leagues, streaks, XP boosts, "limited-time" anything | [Gamification misuse study, arXiv 2203.16175](https://arxiv.org/abs/2203.16175) (I read the abstract; findings are summarised from search results, so check the paper before quoting) |
| GitHub contribution graph | Removing the streak counter changed behaviour: long streaks were abandoned and one-a-day contributions dropped, which suggests people were maintaining counters for their own sake | A calm activity view is fine; a streak number is not | Any consecutive-day counter | [How Gamification Affects Software Developers, arXiv 2006.02371](https://arxiv.org/abs/2006.02371); [Hanselman on activity guilt](https://www.hanselman.com/blog/github-activity-guilt-and-the-coders-fitbit) |
| Wordle | One puzzle a day created scarcity; the emoji share grid was spoiler-free and was invented by players, then built in | A share artefact that proves effort and hides the answer. Ours hides the wallet | The daily limit itself (it is scarcity, which we reject as fake urgency) | [Game Developer: Josh Wardle on Wordle's success](https://www.gamedeveloper.com/marketing/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success) |
| Revoke.cash | Frames itself as preventative hygiene, free to use, explicit that it does not recover stolen funds, and tells you when an approval should be kept | Safety copy is honest about limits. "Keep" is a legitimate, rewarded outcome | Premium upsell patterns | [Revoke.cash FAQ](https://revoke.cash/faq), [what are token approvals](https://revoke.cash/learn/approvals/what-are-token-approvals) |
| Monkeytype | Personal bests are against yourself; XP depends on accuracy (below 50% gives none) | Compare people only to their own past; reward accuracy of understanding, not volume | Daily bonus and streak bonuses, weekly XP leaderboard | [Progression guide (unofficial mirror of the docs, verify against the repo)](https://www.mintlify.com/monkeytypegame/monkeytype/guides/progression) |
| Strava | Privacy zones mask sensitive locations; the "Year in Sport" report is private to the user | Private by default; a recap the user owns | Kudos or comparison feeds | [Strava Metro / privacy zones commentary](https://www.insidehook.com/wellness/strava-metro-became-secret-weapon-city-planners). Evidence here is thin (mostly theses), so this is a design analogy, not a proof |
| Linear | A short flow with no tour; the first-run empty state is the onboarding; no confetti on the first task | Teach by doing in the first 10 seconds; no celebration for trivial steps | Checklist-wall onboarding | [Candu teardown](https://www.candu.ai/blog/linear-onboarding-teardown), [Smashing on empty states](https://smashingmagazine.com/2017/02/user-onboarding-empty-states-mobile-apps) (secondary sources, not Linear's own) |
| Pokédex-style collections | Visible gaps make people want to fill them; completion counters can also create anxiety | A field guide with visible empty slots, but collection requires only reading, never acting | A "100%" target that can only be reached by transacting | [Yu-kai Chou on collection sets](https://yukaichou.com/advanced-gamification/game-design-technique-collection-sets/) (marketing source; the "50% effect" claim is his, not a controlled finding), [Simply Psychology on completionism](https://www.simplypsychology.com/articles/gaming-completionism-anxiety) (AI-assisted draft) |

Honest note on evidence: the Duolingo and GitHub items rest on academic studies; the rest are practitioner write-ups or secondary teardowns. I did not find primary sources for Strava's or Linear's design intent.

**Design rules distilled:** reward understanding, cap everything, compare only to yourself, make "keep" and "do nothing" first-class wins, and never let a game number depend on the user transacting.

## 2. Visual direction ("very vibrant")

Keep the receipt paper as the stage so money numbers stay calm, and put the colour into stickers, stamps and Dusty.

- Palette (outlined in ink, hard offset shadows, sticker style): tangerine `#FF7A1A`, bubblegum `#FF4F8B`, electric blue `#2F6BFF`, lime `#7BD62E`, sunshine `#FFC933`, grape `#7A3DFF`. Text on any of them is ink `#20201D` (check contrast: ink on lime and sunshine passes AA; use white on grape and electric blue only at 18 px+ bold).
- Each category owns a colour: **Read** = electric blue, **Practice** = sunshine, **Safety** = lime, **Collect** = bubblegum, **Level** = grape.
- Type: Fraunces for big moments, Plex Mono for numbers (unchanged).
- Motion: springy pops (200-400 ms), one thing moving at a time, all gated by Game mode and `prefers-reduced-motion`.
- Financial numbers never sit on a coloured background and never animate except the one count-up in section 8.

## 3. XP and levels (BUILT, plus one NEW event)

XP is a learning meter. Each row pays out up to `max` times in total.

| Event | XP | Max | Why it teaches |
|---|---:|---:|---|
| `scan_done` | 20 | 1 | Read a wallet |
| `evidence_opened` | 5 | 3 | Opened "Why this verdict?" |
| `exit_slider_used` | 10 | 1 | Learned that size changes price |
| `refusal_seen` | 15 | 1 | Saw a token we will not guess about |
| `jupiter_checked` | 10 | 1 | Checked an estimate against a second source |
| `practice_run` | 25 | 1 | Rehearsed without signing |
| `practice_run_with_close` | 10 | 1 | Practised closing an empty account |
| `kept_after_review` | 10 | 1 | Read evidence, then chose to keep |
| `all_evidence_reviewed` | 20 | 1 | Read every card in one wallet |
| `receipt_viewed` | 20 | 1 | Reviewed a confirmed receipt |
| `field_type_found` **NEW** | 5 | 4 | Met a new token type (healthy, thin, stuck, frozen); empty gives none |

Max total: 175 XP. Levels (unchanged thresholds): New Explorer 0, Archive Scout 20, Market Reader 40, Liquidity Analyst 65, Safety Specialist 90, Wallet Archivist 120, Cleanup Master 150.

**Where I deviate from your list.** You listed "closing empty accounts" as a safe behaviour to reward. Closing empty accounts is safe, but a reward attached to the real transaction pays people to do more transactions, which is exactly your G1. So the XP goes to the *practice* close (once) and to *reading the receipt* (once). The real cleanup gets a celebration (section 8), not XP. If you want a real-close badge, make it once-ever, awarded only after confirmation, and never scaled by how many accounts were closed.

## 4. Achievements: 11 badges (8 BUILT, 3 NEW)

Rules are exact and evaluated from counted events. Badge art: sticker-shaped, drawn from the same SVG primitives as Dusty (no emoji), one shape per badge so each is recognisable at 48 px.

| # | Badge | Exact unlock rule | Art idea (shape, colour) |
|---|---|---|---|
| 1 | First Discovery | `scan_done >= 1` | Magnifier over a receipt (circle, blue) |
| 2 | Liquidity Detective | `jupiter_checked >= 1` | Two overlapping price curves (octagon, blue) |
| 3 | We Don't Guess | `refusal_seen >= 1` | Question-mark stamp, dashed edge (ticket, bubblegum) |
| 4 | Safety First | `practice_run >= 1` | Hard-hat Dusty (shield, lime) |
| 5 | Patient Investor | `kept_after_review >= 1` | Sleeping jar with a clock (circle, grape) |
| 6 | Empty Account Expert | `practice_run_with_close >= 1` | Open empty drawer (square, sunshine) |
| 7 | Receipt Collector | `receipt_viewed >= 1` | Torn receipt edge (ticket, tangerine) |
| 8 | Wallet Archivist | `all_evidence_reviewed >= 1` | Stack of labelled folders (octagon, grape) |
| 9 | Thin Ice **NEW** | A slider reading with haircut >= 10% (`thin_ice` event) | Cracked ice disc (circle, blue) |
| 10 | Frozen Fact **NEW** | `evidence_opened` on a card whose type is `frozen` (`frozen_read` event) | Snowflake padlock (hexagon, electric blue) |
| 11 | Field Naturalist **NEW** | `field_types_found >= 4` of the 5 types | Binoculars (shield, bubblegum) |

Badges show their rule before they are earned (a locked badge reads "Open the evidence on a frozen token"). Locked slots are visible gaps, with no percentage banner and no "complete the set" language.

## 5. Quests: untimed, one idea each

No "daily", no reset, no countdown. A quest is a permanent card that points at one concept and completes from an existing event. It earns the stamp, not extra XP (so nothing is double-counted).

| Quest | Idea taught | Completes on | Where it points |
|---|---|---|---|
| Find a token you cannot sell | Some tokens have no real exit | `refusal_seen` | Day-old pool example token |
| Make the price move | Bigger orders get worse prices | `exit_slider_used` | Liquidity Lab |
| Ask a second source | One estimate is not a fact | `jupiter_checked` | "Check against Jupiter" button |
| Find thin ice | A token can be sellable but expensive to sell | `thin_ice` | Small-cap example token |
| Spot a frozen one | An issuer can freeze your tokens | `frozen_read` | A token whose card shows the freeze warning |
| Rehearse, don't sign | Practising costs nothing | `practice_run` | Practice Room |
| Keep on purpose | Doing nothing is a valid decision | `kept_after_review` | Any keep card |

Display: a horizontal row of 7 sticker cards in the expedition log, and the first uncompleted one is shown as a single line under the hero ("Next idea: find a token you cannot sell").

## 6. Tidiness score (0-100), transparent formula

Classify each token account in the scanned wallet:

- **healthy**: priced and has an exit estimate with value at or above the sell threshold
- **empty**: zero balance (closable)
- **dust**: priced but below the sell threshold
- **unknown**: we refused to price it (never counted as clutter, because we do not know)

```
N = healthy + empty + dust + unknown            (N = 0 -> show "nothing to tidy", no score)
tidiness = round( 100 * (1 - (empty + dust + 0.5 * unknown) / N) )
```

Show the formula and the four counts beside the number. Rules:

- It describes the wallet's *current state*. It never awards XP and is never a goal. Copy: "A tidy wallet is not a better wallet. Keeping tokens is fine."
- Unknown counts half so the score is not improved by burning things we could not price.
- Airdropped spam can lower it. The card says so ("not your fault").
- The score is computed fresh from data each scan; only the last 10 results (score and count, no addresses) are kept to draw a small before/after.

The existing function only counts clutter share; this adds the `unknown` half-weight and the `N = 0` case.

## 7. Field guide: types you have met

Five entries, classified by the exit engine's output (so it is derived from CoinGecko data, not from a label we invented):

| Type | Rule (from `EstimateResult` and token facts) | Lesson text (one line) |
|---|---|---|
| Healthy | Estimate exists and haircut <= 3% at the size shown (your position, or the Lab slider) | "Deep pools: you would get close to the quoted price." |
| Thin | Estimate exists and haircut > 3% at the size shown | "You can sell it, but the price moves against you." |
| Stuck | Refusal other than token-extension (no pool, too new, position too large, price disagreement, odd volume) | "We cannot tell what this would fetch. That is not the same as worthless." |
| Frozen | Freeze authority present, or refusal `TOKEN_EXTENSION` | "The issuer can freeze this token. Selling may fail." |
| Empty | Zero-balance account | "Holds nothing. Closing returns the account's deposit." |

Collecting needs only reading: you meet a type by scanning a wallet **or by opening an example token**, so a newcomer can fill slots without a wallet and nobody needs to transact to complete the guide. Store only counts and first-seen time per type, never mints or symbols.

## 8. The success moment (after a real, confirmed cleanup)

Trigger: `done.unresolved === 0 && done.sigs.length > 0`, from confirmed on-chain data (already how the jar's `confirmed` phase works). Never from "submitted".

1. **Stamp:** a CONFIRMED stamp lands on the receipt (scale 1.4 to 1 over 300 ms).
2. **Count-up:** the measured net change counts from 0 to the actual value over about 900 ms, using the existing `CountUp` (currently used only on the estimate, so wire it to `done.actualNet`). The final frame is exactly the measured number, and the "measured" label stays beside it.
3. **Jar:** the solid coin and one soft glow pulse (already built, finite, then still).
4. **Dusty:** the success pose, three hops, then still.
5. **Honest line:** "Matches the expected amount to the lamport" or "differs from expected" (already built). If anything is unresolved, there is no celebration, only a plain explanation.

**Confetti alternative that respects reduced motion:** do not use confetti at all. In Game mode with motion allowed, use a short "ink splash" (about 12 small paper-scrap sprites that fall once, CSS only, under 1 s). With `prefers-reduced-motion: reduce` or Quiet mode: no sprites, no count-up (show the final number immediately), a static stamp, and an `aria-live` line "Cleanup confirmed on chain: net +0.00xxx SOL (measured)". The information is identical in all three modes.

## 9. Showing it in 10 seconds, and to a judge

**Newcomer, first 10 seconds** (what the page already half-does):

- 0-3 s: Dusty plus one headline and one sentence: "Paste a wallet or tap an example."
- 3-7 s: tap an example token; the Liquidity Lab opens with the slider already live.
- 7-10 s: drag the slider; the number changes, a "+10 XP" pop appears once, and the "Make the price move" quest gets its stamp. A one-line passport strip is always visible: `Level 1 · Badges 0/11 · Field guide 0/5`.

**Judge, 3-minute video** (gamification gets about 30 seconds in total; the rest sells usefulness and CoinGecko use):

| Time | Shot | What it proves |
|---|---|---|
| 0:00-0:20 | Problem plus the home page | Newcomer lens, design |
| 0:20-0:50 | Scan the example wallet; cards appear, field guide slots fill, one XP pop | CoinGecko-driven product, gamification is derived from data |
| 0:50-1:20 | Liquidity Lab slider, then the "We don't guess" stamp on a refusal | The honest engine, the key differentiator |
| 1:20-1:45 | Practice run; jar shows a dashed ghost coin labelled SIMULATION | Safe rehearsal |
| 1:45-2:20 | Real cleanup: confirmed, count-up, receipt, explorer link | End-to-end on Solana mainnet |
| 2:20-2:40 | Toggle Quiet mode, open devtools to show the single localStorage key, press Reset | The guardrails, shown rather than claimed |
| 2:40-3:00 | Close on the proof link | Runnable from the README |

## 10. Data model (localStorage key `safaigiri.game.v2`)

```json
{
  "v": 2,
  "mode": "game",
  "createdAt": 1797000000000,
  "xp": 85,
  "counts": {
    "scan_done": 1, "evidence_opened": 4, "exit_slider_used": 3, "refusal_seen": 1,
    "jupiter_checked": 1, "practice_run": 1, "practice_run_with_close": 1,
    "kept_after_review": 0, "all_evidence_reviewed": 0, "receipt_viewed": 0,
    "field_type_found": 3, "thin_ice": 1, "frozen_read": 0
  },
  "unlocked": { "first-discovery": 1797000100000, "safety-first": 1797000900000 },
  "quests": { "find-unsellable": 1797000500000, "make-price-move": 1797000300000 },
  "field": {
    "healthy": { "seen": 2, "firstAt": 1797000100000 },
    "thin":    { "seen": 1, "firstAt": 1797000100000 },
    "stuck":   { "seen": 1, "firstAt": 1797000500000 },
    "frozen":  { "seen": 0, "firstAt": null },
    "empty":   { "seen": 3, "firstAt": 1797000100000 }
  },
  "tidiness": [ { "at": 1797000100000, "score": 62, "n": 8 } ],
  "seen": { "intro": true }
}
```

Never stored: wallet addresses, mints, symbols, balances, amounts, signatures. Migration: if `v` is not 2, start fresh (progress is cheap).

## 11. Events to track

All are local function calls to `award(...)`; nothing is sent anywhere.

| Event | Fired when | Source | Status |
|---|---|---|---|
| `scan_done` | A scan returns | `page.tsx` after fetch | BUILT |
| `evidence_opened` | "Why this verdict?" opened | `TokenCard` | BUILT |
| `exit_slider_used` | First slider move | `ExitCheck` | BUILT |
| `refusal_seen` | Engine returns a refusal | `ExitCheck`, `TokenCard` | BUILT |
| `jupiter_checked` | Jupiter quote returned | `ExitCheck` | BUILT |
| `practice_run` / `practice_run_with_close` | Practice run built | `cleanup.tsx` | BUILT |
| `kept_after_review` | A row is unticked | `cleanup.tsx` | BUILT |
| `all_evidence_reviewed` | Evidence opened on every card | `page.tsx` | BUILT |
| `receipt_viewed` | Receipt shown after confirmation | `cleanup.tsx` | BUILT |
| `field_type_found(type)` | A card's type is seen for the first time | classify in `scan.ts` / `ExitCheck` | NEW |
| `thin_ice` | Slider reading with haircut >= 10% | `ExitCheck` | NEW |
| `frozen_read` | Evidence opened on a frozen card | `TokenCard` | NEW |
| `tidiness_computed(score, n)` | After a scan | `page.tsx` | NEW |
| `share_card_created` | User opens the share preview | share UI | NEW |
| `progress_reset` | Reset pressed | `GameProvider` | BUILT (not counted) |

Deliberately **not tracked**: burns, sells, closes executed, amounts, number of transactions.

## 12. Share card

Not leaderboard material: it shows what you learned, never what you hold.

- Content: "Safaigiri · Level 4 Liquidity Analyst · 7/11 badges · Field guide 4/5". Optional: the tidiness change as a delta ("+18 points"), with no balance, no address, no token names.
- Format: 1200x630 PNG built with the existing `next/og` route pattern (`/api/og/progress?lvl=4&b=7&f=4`), parameters clamped to small integers on the server, plus a Wordle-style text version to paste.
- Consent: a preview first; "Download" or "Copy"; nothing is posted automatically. A footer line reads "Estimates by Safaigiri. Data provided by CoinGecko."

## 13. Six-hour plan, and what to cut first

Already built, so it costs nothing: XP, levels, 8 badges, Quiet mode, reset, the tidiness score (simple version), Dusty states, the jar, practice-run labelling.

| Hour | Build | Why it earns its place |
|---|---|---|
| 1 | Field-type classifier plus `field_type_found`, `thin_ice`, `frozen_read` events, and extend the guardrail tests (G1, G2) | Data-driven and demonstrates the honest engine; the tests are the proof of ethics |
| 2 | Field guide panel (5 slots) and the 10-second passport strip | The most visible new thing on screen |
| 3 | Success moment: wire `CountUp` to the measured net, stamp, reduced-motion path | The emotional peak of the demo |
| 4 | Vibrant visual pass: palette tokens, sticker badges (SVG), quest row | "Very vibrant" |
| 5 | Tidiness formula with counts and the explanatory copy | Transparency judges can inspect |
| 6 | Dry-run the video script, fix rough edges, README section on guardrails | Execution matters more than features |

**Cut in this order if time runs short:**

1. Activity map (the GitHub-style grid). Not in this design on purpose.
2. Share card (nice for virality, irrelevant to judging).
3. Custom SVG badge art (keep the current icons).
4. Quests as separate cards (the badge list already carries the same rules).
5. The 3 new badges (keep the 8).
6. Tidiness history.

**Never cut:** the guardrail tests, Quiet mode, the reset button, the "SIMULATION" and "CONFIRMED" labelling, and the rule that nothing celebrates before confirmation.
