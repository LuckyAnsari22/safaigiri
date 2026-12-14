# Safaigiri

**The asset accountability layer for Solana wallets. Know what you own. Know what it is worth. Know what you can safely do about it.**

A wallet shows a balance. It does not tell you whether you could sell that balance, where the token came from, or what an empty account is costing you. Safaigiri reads a wallet, tests every token against real liquidity from CoinGecko, gives each one a decision with its evidence (or says it does not know), and lets you act with your own wallet: simulate first, sign yourself, then verify the receipt on the chain.

One lifecycle, five stages: **Reality** (executable value, not spot price) → **Provenance** (where it came from) → **Decision** (keep, exit, close, burn, or review when we cannot decide safely) → **Assurance** (practice run, simulation, re-read, hold-to-confirm) → **Ledger** (receipt you can re-check by signature).

**Honest scope:** shipped today is wallet hygiene. Portfolio intelligence is direction, not a feature. No mainnet transaction has been run by the author yet; see Known limits in DOCUMENTATION.md.

Built for the Long Tail hackathon (Consumer track). Market data provided by [CoinGecko](https://www.coingecko.com/en/api); on-chain pool data provided by [GeckoTerminal](https://www.geckoterminal.com). Not affiliated with CoinGecko, Jupiter or Solana Foundation.

<!-- TODO before submitting: add 2-4 screenshots/GIFs from the live build (docs/), live demo link, demo video link, and the mainnet proof link below. -->

## The experience

The tool is serious; the interface is friendly. A small mascot, **Dusty**, reacts to what the app finds, next to a **SOL Recovery Jar**. The jar shows a solid coin only after a transaction is confirmed on chain; a practice run shows a dashed ghost coin labelled as a simulation; the app is seven chapters (Enter the Archive, Discover, Liquidity Lab, Decision Board, Practice Room, Final Checkpoint, Grand Receipt). XP and badges are earned only for learning and safe steps: **never for selling, burning, spending or doing more transactions**, and there are no streaks, random rewards, tokens or leaderboards. Progress is stored only in your browser, and every rule is visible in the app (expedition log). A **Quiet mode** switch removes all decoration and animation but keeps every number and control. The 3D scene is built from code (no model files), loads lazily, and renders on demand (no idle animation loop), and is replaced by an equivalent static SVG with reduced motion, low-memory or data-saver devices, or when WebGL is unavailable.

## Built during the hackathon

This is a new project, started for this hackathon. Its git history begins on 12 Dec 2026 (scaffold), and everything in the repository was written on or after that date, including the exit-value engine, the wallet scan, the verdict rules, the transaction builder, the Before-you-buy check, the receipt verifier and the interface. It is not a template, starter or Builder Kit recipe with a new skin. Third-party assets (3D models, video clips) keep their own licences, listed in `public/assets/3d/ASSET-LICENSES.md`.

## What it does

1. **Scan** a wallet by address (no signing, no account). Safaigiri reads every token account and its on-chain rent.
2. **Decide** per token: *sell* (a real exit exists), *close* (empty account), *burn* (no exit worth taking), *keep* (with the reason). Positions worth $25 or more, and SOL/USDC/USDT, are never touched.
3. **Exit Check**: for any token, a slider shows "if you sold $X you would get about $Y", a haircut meter, and a curve across sizes. When the data is too thin it says **"We will not guess"** and why, instead of showing a number.
4. **Clean up**: close empty accounts and burn dead tokens. A **practice run** builds and simulates the real transactions without ever asking the wallet to sign. Burns need a hold-to-confirm. A receipt compares the SOL you got back with the SOL we predicted, to the lamport.
5. **Accuracy is published**: [`VALIDATION.md`](VALIDATION.md) (also at `/validation`) compares our estimates to live Jupiter quotes, including where we are wrong.

## How CoinGecko API is used

All market data comes from the CoinGecko Onchain (GeckoTerminal) API, server side, never in the browser:

| Endpoint | Used for |
|---|---|
| `/onchain/wallets/{address}/balances?networks=solana` | Priced view of the wallet (price, value per token) |
| `/onchain/networks/solana/tokens/{mint}/pools` | Pool reserves, DEX, fee, 24h volume and trades, pool age: the inputs of the exit model |
| `/onchain/simple/networks/solana/token_price/{mint}` | Token price used as the model's reference |
| `/onchain/networks/solana/tokens/{mint}/info` | Creator powers (mint and freeze authority), holder count and top-10 share, honeypot flag: the "Before you buy" check |
| `/onchain/networks/solana/tokens/{mint}/top_holders` | Largest wallets (liquidity pools are labelled and not counted as whales) |
| `/onchain/networks/solana/tokens/{mint}/trades` and `/pools/{pool}/trades` | Which way the last ~300 trades lean; one-wallet wash-trade check |

Safaigiri's own work on top: a liquidity-merging price-impact model, the verdict rules and every label are **Safaigiri's estimates, not CoinGecko fields**, and the app says so.

## How Solana is used

- Reads every SPL Token and Token-2022 account of the wallet over RPC (`getTokenAccountsByOwner`) and the rent lamports **of each account**, so the dust budget is measured, not assumed.
- Reads each mint (decimals, freeze/mint authority, Token-2022 extensions) from chain. Tokens with transfer fees or hooks are refused.
- Builds `burnChecked` + `closeAccount` transactions in the browser, **simulates them**, re-reads the accounts right before signing (aborts if anything changed), then your wallet signs. Safaigiri never sees keys.
- Sells are handed to Jupiter (prefilled link); Safaigiri does not custody or route funds.

## How the exit estimate works (short)

Exit-grade pools (token paired with SOL/USDC/USDT) are merged into one virtual constant-product pool; the output for a size is `Y·a/(X+a)` after fees. Concentrated-liquidity pools return a **range**, not a point. The model refuses when the position is more than 20% of one side of the pool, the pool is under an hour old, pools disagree on price by more than 10%, or the token has extensions. Details and thresholds: `src/lib/engine/`.

## Accuracy (read the caveat)

Measured against live Jupiter quotes. Full tables, the ten worst estimates and every refusal are in [`VALIDATION.md`](VALIDATION.md) (also at `/validation`).

**Holdout run (rules frozen first, fresh tokens never used before: 68 tokens, 147 scored rows with a reliable Jupiter reference).**

| size | median abs error | p90 abs error |
|---|---|---|
| $10 | 0.0 pts | 0.0 pts |
| $100 | 0.0 pts | 0.2 pts |
| $1,000 | 0.1 pts | 0.6 pts |
| $10,000 | 0.5 pts | 3.0 pts |

- Ranges for concentrated pools contained the measured haircut in 93 of 95 cases (98%), mean width 4.3 points.
- **Where it is weak:** we refuse a lot (31% of rows at $10, 57% at $10,000), and only 64% of refusals were cases where the token really was hard to sell. The wash-trading rule was close to a coin flip on this sample (10 of 20 refusals were genuinely hard to sell, 7 were easy). A refusal means "we will not guess", not "this cannot be sold". We kept the rules as frozen and did not tune them to this run.
- An earlier, post-hoc-amended run on 61 tokens gave similar accuracy (median 0.0 / 0.0 / 0.0 / 0.3 pts), but it is **not** an out-of-sample test.

**Honesty notes.** (1) Two rules were changed *after* the first run showed problems (a reliable-baseline filter, and freeze authority downgraded from refusal to warning); the first run's raw file is kept and the changes are in `VALIDATION_PROTOCOL.md`. (2) The wash-trading rule was added before the holdout run, which is the only clean out-of-sample test. (3) Jupiter quotes are indicative, not executed trades. (4) The pool-type mapping per DEX is our own, unverified. (5) One snapshot in time, not a guarantee.

## Known limits

Concentrated-liquidity pools get a range, not a point. Tokens with transfer fees or hooks are refused. Estimates use pool reserves, not order books. Pools younger than an hour are not estimated. In-app selling is not built: sells open in Jupiter.

## Run it

Two paths. Node 20+.

```bash
npm ci --legacy-peer-deps

# 1. No key needed: recorded snapshot (works after the hackathon key expires)
npm run demo            # then open http://localhost:3000 and try the example tokens

# 2. Live data
cp .env.example .env    # add COINGECKO_API_KEY (Analyst/pro key); set SOLANA_RPC to a keyed endpoint (the free public one is rate-limited; browsers reach it through the /api/rpc relay)
npm run dev
```

Other commands: `npm test`, `npm run typecheck`, `npm run validate` then `npm run report` (re-creates `VALIDATION.md` from fresh Jupiter quotes), `npm run record:tokens` (re-records demo fixtures).

In demo mode every screen is labelled "Recorded snapshot" and signing is switched off; the practice run still builds and simulates real transactions.

## Safety rules (tested)

Never touch positions of $25 or more; never touch SOL/USDC/USDT; default is Keep; unpriced burns need a second confirmation; every transaction is simulated before signing; the wallet that signs must be the wallet that was scanned; accounts are re-read before signing; no keys on the server. See `src/lib/verdict.test.ts` and `src/lib/tx.test.ts`.

## Mainnet proof

<!-- TODO after the throwaway-wallet run: link the close + burn transactions and paste the lamports receipt. Nothing here is claimed until it exists. -->

_Pending: one real close and one real burn from a throwaway wallet, with explorer links._

## Licence

MIT. See `THIRD_PARTY_NOTICES.md` for dependencies and fonts.

## Appendix: extra tools and the SIH research (not the product thesis)

The story is Dusty the kabadiwala: weigh your junk fairly, sort it, hand it over on paper. `/chowk` holds the scam, privacy, label, attestation and sealing desks. [SIH_COVERAGE.md](SIH_COVERAGE.md) says honestly what each of 43 Smart India Hackathon statements became (12 built, 19 partial, 12 not built). Safaigiri borrows ideas from them; it does not solve them and is not affiliated with SIH.

## Before you buy (token check)

On every token page, three more CoinGecko onchain endpoints (`/tokens/{mint}/info`, `/top_holders`, `/trades`) feed a plain-language check: how concentrated ownership is (liquidity pools are not counted as whales), whether the creator can still print or freeze, and which way the last ~300 trades lean. Missing data is shown as unknown, never guessed, and a clean result is not a safety guarantee. Code: `src/lib/tokencheck.ts` (pure, tested), `src/lib/tokencheckservice.ts`, `/api/check/[mint]`.
