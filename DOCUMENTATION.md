# Safaigiri: project documentation

Status date: 14 Dec 2026. Submission closes 15 Dec 2026 23:59 UTC.

## 1. What it is

Safaigiri is a non-custodial Solana wallet-cleanup app with an honest exit-value engine. Paste a wallet and, for every token, get a verdict (sell, close, burn or keep) plus the evidence behind it. A Liquidity Lab shows what a sale of any size would really return, using CoinGecko on-chain pool data. When the data does not support a number, the app says "we will not guess".

Tagline: *Paste karo. Bhaav dekho. Safai karo.*

## 2. Done versus not done

| Area | State |
|---|---|
| Exit engine (4 methods, 9 refusal rules, wash-trade check) | Built, unit-tested, validated on a held-out sample |
| CoinGecko data layer (retry, timeout, cache, fixtures) | Built |
| Wallet scan and verdict rules | Built, tested |
| Transaction builder (close, burn, batching, simulation, stale-account check) | Built, tested **offline**; never signed on mainnet |
| Cleanup flow (decision board, practice run, final checkpoint, receipt) | Built; the real signing path is **untested with a real wallet** |
| Liquidity Lab, token page, share card, validation page | Built, checked in a browser |
| Brand, Dusty mascot, SVG jar, lazy 3D jar | Built, checked in a browser |
| Gamification (XP, 7 levels, 13 badges, field guide, tidiness, success moment) | Built; the scan-driven path is unverified on screen because no scan fixture exists |
| Motion tokens and design system | Tokens added; existing animations not yet migrated to them |
| Quest cards, badge artwork, progress share card, sound | **Designed, not built** |
| Mainnet proof (one close, one burn, explorer links) | **Not done: needs your throwaway wallet** |
| Demo-mode wallet fixture | **Not done: needs the same wallet address** |
| Screenshots, live deploy, demo video, submission form | **Not done** |
| Real-phone tests (Android frame rate, power) | **Not done** |
| Production build timing of full JS bundle | Not measured; only the 3D chunk (243 KB gzipped, lazy) |

## 3. Architecture

Next.js 16.5 (App Router, Cache Components) and React 19.3, TypeScript. No server-side keys. All wallet actions are built client-side and signed by the user's wallet.

```
Browser
  page.tsx            scan UI, results, field guide, tidiness
  cleanup.tsx         decision board, practice run, checkpoint, receipt
  ExitCheck.tsx       Liquidity Lab (token page)
  game/*              XP, badges, field guide (localStorage only)
  hero/*              Dusty, SVG jar, lazy 3D jar
        |
        v
Server routes (Next route handlers)
  /api/scan           wallet -> verdict rows   (maxDuration 60)
  /api/exit/[mint]    token -> pools, curve, estimate at size
  /api/jupiter        live Jupiter reference quote
  /api/og/[mint]      1200x630 share card
        |
        v
CoinGecko Pro API (onchain endpoints)   Jupiter quote API   Solana RPC
```

## 4. Data and external services

- **CoinGecko onchain API** (Analyst key, header `x-cg-pro-api-key`, host `pro-api.coingecko.com/api/v3`): wallet balances, token pools, simple token price, pool trades, megafilter (validation sampling), new pools. The key lives only in the gitignored `.env`.
- **Jupiter** (keyless quote API) as an independent reference check, never as the estimate itself.
- **Solana RPC** for token accounts, rent, simulation and sending.
- **Demo mode** (`DEMO_MODE=1`, or no CoinGecko key): serves recorded fixtures from `fixtures/` so the app runs without a key or network. The key expires 31 Dec 2026, so this matters.

## 5. The exit engine (`src/lib/engine`)

- Merges exit-grade pools into one virtual constant-product pool (R1). Concentrated-liquidity pools return an interval (R3). Refusal (R4) covers everything else. There is **no** trade-based estimation method: `R2_trades` exists only as an unused type name. Recent trades are used for one thing, the wash-trading check below. (An earlier version of this document claimed R2 was built; that was wrong.)
- Refusals: no pool, no reserve, position too large (over 20% of a pool side), pool too new (under 1 hour), price disagreement, anomalous volume, unknown DEX at large size, token extension, data unavailable.
- Wash-trading check: if one sender accounts for over 50% of the last 300 trades (at least 30 trades), the estimate is refused.
- A freeze authority is a warning, not a refusal.
- Every estimate carries a confidence level and its assumptions, and is labelled "SIMULATED EXIT · NOT AN EXECUTION QUOTE".

**Measured accuracy** (held-out run of 68 tokens, 147 scored rows, rules frozen first; full detail in `VALIDATION.md`):

| Size | Median absolute error (points) | 90th percentile | Refusal rate |
|---|---|---|---|
| $10 | 0.0 | 0.0 | 31% |
| $100 | 0.0 | 0.2 | 33% |
| $1,000 | 0.1 | 0.6 | 41% |
| $10,000 | 0.5 | 3.0 | 57% |

Interval coverage 98% (93 of 95), refusal precision 64%. The wash-trading rule was close to a coin flip (10 of its 20 refusals were genuinely hard to sell). Nothing was tuned after seeing the holdout.

## 6. Verdict rules (`src/lib/verdict.ts`)

Core assets (wSOL, USDC, USDT) are never touched. Positions of $25 or more are never touched. Empty accounts are closed. Tokens that cost more to sell than they return are burned (with a second confirmation when unpriced). Anything the engine will not estimate is kept: "we will not guess".

## 7. Safety rules (tested in `safety.test.ts` and `tx.test.ts`)

Simulate before signing. Re-read accounts just before signing and abort if they changed. The signing wallet must equal the scanned wallet. Burn instructions come before close, with correct account indexes. Rent goes to the owner. Transactions are batched under the 1232-byte limit. No server holds keys. A burn needs hold-to-confirm or a checkbox plus button. A practice run needs no wallet and is labelled as a simulation. Receipts use confirmed chain data, and fees come from `getTransaction().meta.fee`.

## 8. Gamification (`src/lib/game.ts`, `src/app/game/*`)

- **XP** only for learning and safe steps: scan, opening evidence, using the slider, seeing a refusal, checking Jupiter, a practice run, practising a close, keeping after review, reading every card, reviewing a receipt, meeting a new kind of token. Each event is capped. Maximum 190 XP.
- **7 levels:** New Explorer 0, Archive Scout 20, Market Reader 40, Liquidity Analyst 65, Safety Specialist 90, Wallet Archivist 120, Cleanup Master 150.
- **12 badges (the last, Rent Reader, was added 14 Dec):** First Discovery, Liquidity Detective, We Don't Guess, Safety First, Patient Investor, Empty Account Expert, Receipt Collector, Thin Ice, Frozen Fact, Field Naturalist, Wallet Archivist.
- **Field guide:** healthy, thin, stuck, frozen, empty, classified from the engine's output.
- **Tidiness score:** `100 × (1 − (empty + small + ½ unguessed) ÷ all tokens)`, shown with its formula.
- **Success moment:** only after every transaction is confirmed; measured SOL count-up, stamp, paper scraps; stills under reduced motion and Quiet mode.
- **Guardrails (tests):** no XP for selling, burning or spending; no randomness; no streaks, daily limits, countdowns or leaderboards; progress holds no wallet, mint or amount; stored only in `localStorage` (`safaigiri.game.v2`); one-click reset; Quiet mode keeps every number and control.

## 9. Brand and visuals

- **Dusty**, an original SVG dust-explorer mascot with five states (idle, discovery, thinking, success, warning), driven by real app events.
- **SOL Recovery Jar**, an SVG by default, with a lazy-loaded three.js version (renders on demand, pauses off-screen, falls back for reduced motion, low-memory devices, data saver or no WebGL). A solid coin appears only after on-chain confirmation; a practice run shows a dashed ghost coin labelled as a simulation.
- Logo, wordmark and favicon are original and generated from code (`npx tsx scripts/brand.mts`). There are no third-party media assets (`ASSET_MANIFEST.md`, `public/assets/3d/ASSET-LICENSES.md`).

## 10. Routes and key files

| Route | Purpose |
|---|---|
| `/` | Scan, results, field guide, tidiness, cleanup |
| `/token/[mint]` | Liquidity Lab for one token |
| `/validation` | Accuracy report page |
| `/api/scan`, `/api/exit/[mint]`, `/api/jupiter`, `/api/og/[mint]` | Server routes |

Other docs in the repo: `README.md`, `SUBMISSION.md`, `VALIDATION.md`, `VALIDATION_PROTOCOL.md`, `GAMIFICATION_DESIGN.md`, `MOTION.md`, `VIDEO_PLAN.md`, `PROMPTS.md`, `THIRD_PARTY_NOTICES.md`, `ASSET_MANIFEST.md`.

## 11. Run, test, check

```powershell
npm i --legacy-peer-deps
cp .env.example .env        # add COINGECKO_API_KEY; the key is never committed
npm run dev                 # live data
npm run demo                # recorded fixtures, no key or network needed
npm test                    # 72 passing, 1 skipped (a devnet test)
npx tsc --noEmit --incremental false
npx eslint src
npx next build
```

Record a demo scan for a wallet once you have its address: `npx tsx scripts/record.mts wallet <address>` and set `NEXT_PUBLIC_EXAMPLE_WALLET`.

## 12. Known limits

- Estimates are model outputs from pool reserves, not execution quotes, and the validation sample is small and drawn from one data source.
- The refusal rate is high at large sizes (57% at $10,000) by design.
- Real signing has not been exercised; the cleanup is covered by offline tests and a simulation step only.
- The CoinGecko key expires 31 Dec 2026, after which only fixtures work.
- "Safaigiri" and the mascot names have no domain, handle or trademark clearance.
- The 3D jar is simple stylised geometry, not a modelled asset.

### Added 14 Dec 2026 (audit follow-up)

- Tokens with 0 decimals (NFTs and whole-unit tokens) are always kept (`KEEP_NFT_LIKE`); only their empty accounts can be closed. LP and receipt tokens with decimals are still not recognised; they stay unpriced and need the extra burn confirmation.
- Transactions are rebuilt with a fresh blockhash and re-simulated immediately before signing. Wallets that offer only `signTransaction` are signed one at a time; wallets with neither get a plain message.
- `/api/scan`, `/api/exit` and `/api/jupiter` have a per-IP limit and a daily call cap (`src/lib/guard.ts`). The counters live in server memory, so on serverless hosting each warm instance counts separately: this is best effort, not a hard global limit.
- Every screen that shows CoinGecko data carries "Powered by Coingecko API". Each verdict's "Why this verdict?" drawer names its data sources and capture time.
- Still not done: no mainnet transaction, no real-wallet test, no wallet fixture for demo mode.

### Added 14 Dec 2026 (build round 2)

- **Browser RPC relay (`/api/rpc`).** The free public Solana endpoint answers browsers with HTTP 403 (checked from a localhost page), so every practice run and signing step would have failed. The page now talks to a same-origin relay that forwards a short allow-list of methods to `SOLANA_RPC` on the server. The RPC key never reaches the browser. Set `NEXT_PUBLIC_SOLANA_RPC` only if you want the browser to call an RPC directly. Because the relay has no WebSocket, confirmation polls `getSignatureStatuses` (`confirmByPolling`, with tests).
- **`/verify` page and receipt JSON.** After a cleanup the receipt offers "Download receipt (JSON)" and a "check it yourself" link. `/verify` asks the network about a signature and reports closes, burns, fee and the payer's SOL change, and warns if the transaction contains anything other than closes and burns. Checked in a browser only for the "no such transaction" path; **not yet checked against a real Safaigiri transaction**.
- **Hinglish toggle** for each verdict sentence (Roman script; same numbers). Stored in this browser only.
- **Rent 101** newcomer guide with a three-question check; answering all three right pays 10 XP once (total XP is now 185 after this, 190 with Trail Follower) and unlocks the Rent Reader badge.
- **Devnet end-to-end test could not run today:** the devnet RPC faucet is closed (HTTP 410), and the test funds itself by airdrop. It needs a pre-funded devnet key from https://faucet.solana.com.

### Added 14 Dec 2026 (build round 3)

- **"Where did this come from?"** In each token's evidence drawer (tokens with a balance). It reads the account's oldest transaction through the RPC relay and reports who paid for it, when, and whether the wallet's owner signed it; if not, "this token arrived without you asking". It states that this is a fact about one transaction, not proof the sender is a scammer, and warns when an account has 1,000+ transactions (the oldest visible one may not be its first). Logic is unit-tested on hand-built transactions; **it has not been run against a real wallet's history**. Pays 5 XP once and unlocks Trail Follower (13 badges, maximum 190 XP).
- Not built: automatic dust and address-poisoning scoring across all tokens (it would need this check for every account, which is many RPC calls per scan).

### Added 14 Dec 2026 (build round 4: Safai Chowk)

New page `/chowk`, all client-side, nothing uploaded, no new server routes:
- **Thagi desk:** scam-pattern check for messages, links and token names (seed-phrase requests, wallet-connect bait, urgency, family-emergency, brand look-alike domains). It never says "safe".
- **Privacy check:** Aadhaar (with Verhoeff checksum), PAN, phone, email, seed-phrase-shaped text, Solana-key-shaped strings.
- **Address label:** about ten well-known programs; everything else is "unlabelled". No exchange or person is ever named.
- **Pehchaan desk:** wallet-signed message and a verifier (ed25519, no transaction, no cost).
- **Muhar desk:** SHA-256 fingerprints of files, hash-chained log in this browser, chain check, JSON download.
- **Safe habits checklist.**
- **Dust check** on the results page: up to 10 small tokens, reasons listed, patterns not proof.
- 10 unit tests in `chowk.test.ts`. Checked in a browser: the Thagi desk on a bait message. The other desks were not clicked through by hand.
- `SIH_COVERAGE.md` states, for all 43 statements, what is built, partial or refused. Twelve are not built, four of them on purpose.

### Verified 14 Dec 2026 (final pass)

- **Clean clone:** `git clone`, `npm i --legacy-peer-deps`, typecheck, 94 tests, and `DEMO_MODE=1 next dev` all work with no `.env`: home, `/chowk`, `/verify` and token pages return 200 and the token API serves recorded snapshots. (The first clone failed typechecking because `layout.tsx` used a type that Next generates only after the first build; fixed.)
- **Wallet scan in demo mode still returns "no recorded snapshot"** until a wallet fixture is recorded (`npx tsx scripts/record.mts wallet <address>`) and `NEXT_PUBLIC_EXAMPLE_WALLET` is set. This needs a public address from the owner.
- **Key leak check:** the CoinGecko key is absent from `.next/static`, `.next/server`, the working tree and all git history.
- **Structure-only accessibility scan** of the home page in a browser: language set, one h1, skip link, one main landmark, every button, input and link named, no image without alt. Not checked: colour contrast, screen reader behaviour, keyboard order on every page.

### Attribution wording (14 Dec 2026)
CoinGecko's attribution guide (brand.coingecko.com/resources/attribution-guide) accepts the text "Powered by Coingecko API" or "Data provided by Coingecko", and for on-chain data "On-chain data provided by GeckoTerminal" or "Powered by GeckoTerminal", visible near the data and linked. Earlier builds used "Data by Coingecko API", which is not on that list; the shared `Attribution` component now reads "Powered by Coingecko API" and links to coingecko.com/en/api with a utm tag. The guide also forbids implying a partnership or endorsement; no copy here does.

### Verdict vocabulary (14 Dec 2026)
Five verdicts: **keep** (protected on purpose: core assets, NFT-like, high value), **exit** (was "sell": a real exit exists; Safaigiri never swaps), **close** (empty account, rent returns), **burn** (permanent, hold-to-confirm), **review** (we could not decide safely: no price or no data, freeze authority, token-2022 extension, or a hard exit). Only close and burn can ever build a transaction; exit, keep and review never touch the wallet. Review also no longer counts toward "reclaimable SOL". Rule ids renamed to match (EXIT_OK, REVIEW_*).
