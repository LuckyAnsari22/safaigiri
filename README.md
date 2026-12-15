# Safaigiri (सफ़ाईगिरी)

**A price tag is not a buyer.** Paste a Solana wallet and Safaigiri estimates what each token might return at a chosen sale size, accounting for pool impact. When the data cannot support a reliable estimate, it says "we can't tell".

Wallets show a number next to every token. They don't show whether anyone would pay it. On Solana's long tail, selling a few hundred dollars of a token with a "$10M market cap" can move the price by half, or fail outright because the issuer can freeze it. Safaigiri is built around that exit question first. For each token it gives one of five decisions (keep, sell, close, burn, or look closer) with the evidence behind it. For a live wallet, cleanup can be reviewed and simulated before you decide whether to sign; the app never holds keys.

**Honest scope:** what ships today is the exit estimate, the five decisions, rent recovery from empty token accounts, and the receipt check. Portfolio intelligence is direction, not a feature. No mainnet transaction has been run by the author yet; see Known limits in DOCUMENTATION.md.

Built for the Long Tail hackathon (Trading & Financial Markets track). Team: Lucky Ansari ([@LuckyAnsari22](https://github.com/LuckyAnsari22)), solo. Data by [Coingecko API](https://www.coingecko.com/en/api); on-chain pool data from [GeckoTerminal](https://www.geckoterminal.com). Not affiliated with CoinGecko, Jupiter or the Solana Foundation.

| | |
|---|---|
| Live demo | https://safaigiri-39gdbm934-lucky-ansaris-projects.vercel.app |
| Demo video (required, ≤3 min) | _Outstanding: add the public recording link before submitting_ |
| Hype vs reality scout (megafilter) | https://safaigiri-39gdbm934-lucky-ansaris-projects.vercel.app/scout |
| 3-minute demo cases | https://safaigiri-39gdbm934-lucky-ansaris-projects.vercel.app/demo |
| Submission pack (script, form answers, claims) | [`docs/submission/`](docs/submission/README.md) |
| Mainnet proof | see [Mainnet proof](#mainnet-proof) |

## Screenshots

![Front page](docs/screens/01-front.jpg)
![Hype vs reality scout: CoinGecko megafilter pumps next to what a $1,000 sale returns](docs/screens/02-scout.jpg)
![X-ray shields and survival grade for a real token](docs/screens/03-xray.jpg)
![Archive HUD: missions, badges, field guide and settings](docs/screens/04-passbook.jpg)

## The experience

The tool is serious; the interface is a game HUD. Shades of green only, chunky outlined panels with hard shadows, a scanner that sweeps while you decide what to paste, bouncing stat tiles, a scan readout while it works, and a bottom dock that opens the **Archive HUD** (missions, badges, a field guide of token kinds, settings). A small bear, **Dusty**, reacts to what the app finds beside a jar that fills with the rent you recover; the jar shows a solid coin only after a transaction is confirmed on chain, and a practice run shows a dashed ghost coin labelled as a simulation.

Points are given only for learning and for safe steps, **never for selling, burning, spending or doing more transactions**. There are no streaks, random rewards, tokens or leaderboards. Progress lives only in your browser. **Quiet mode** removes all decoration and motion but keeps every number and control. Sound is off until you switch it on, and the 3D background (floating low-poly coins and gems that follow your scroll) is skipped under reduced motion, on weak devices and without WebGL. No wallet to hand? **Play sample** runs the whole flow on made-up holdings, clearly marked SIMULATED.

## See it work in one minute

Open **`/demo`**. It states the problem (the liquidity illusion), then runs six real-token cases against live CoinGecko data or clearly labelled recorded snapshots: a deep pool, a famous-but-thin token, a day-old pool, a small bag in a thin pool, a larger sale that exceeds the pool's safe estimate range, and a $1,000 sale the model refuses to price. Each case shows what the chart says next to the estimate or refusal, and passes or flags drift against an expected range. The page also carries the 3-minute recording script. Snapshots in `fixtures/` keep the cases explorable when the API key is unavailable; those results are labelled "recorded snapshot".

The site opens with a short sniper-scope film: a reticle hops across a blizzard of tokens while red labels reject almost all of them (illustrative, using the engine's real rule names), then snaps onto one target the moment a real request to our API resolves and prints what a $5,000 sale of it returns. It plays once per session, has a Skip button and is skipped under reduced motion.

Other interactive pieces, all driven by real data and labelled where they are illustrative:
- **Spot the trap** (home page): two real tokens, same $1,000 on the chart; pick the one you can sell, then flip the cards.
- **Gravity well and heartbeat** (Liquidity Lab): your position orbits a pool; the closer to the event horizon, the bigger the haircut. The heartbeat is drawn from 24h trade counts and pool depth, and flatlines when there is no pool to sell into.
- **X-ray shields and survival grade** (token page): four layers (creator powers, whale spread, pool depth, sell pressure) scored S to REKT. The scoring rule and thresholds are printed on the card; they are ours, not CoinGecko fields.

## Built during the hackathon

This is a new project, started for this hackathon. Its git history begins on 12 Dec 2026 (scaffold), and everything in the repository was written on or after that date: the exit-value engine, the wallet scan, the verdict rules, the transaction builder, the Before-you-buy check, the receipt verifier and the interface. It is not a template, starter or Builder Kit recipe with a new skin. Third-party assets (3D models, video clips) keep their own licences, listed in `public/assets/3d/ASSET-LICENSES.md`.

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
| `/onchain/pools/megafilter` (Analyst) | **Hype vs reality scout** (`/scout`): Solana pools up 20%+ in 24h with real volume, each re-priced for a $1,000 sale |
| `/onchain/search/pools` | Tokenized stocks on Solana (NVDAx, TSLAx, SPYx, AAPLx) run through the same exit engine |
| `/onchain/wallets/{address}/pnl`, `/onchain/networks/solana/wallets/{address}/trades` | **Wallet record**: realized vs paper PnL and recent swaps, shown above the verdicts |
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

Network: set `NEXT_PUBLIC_CLUSTER` to `mainnet-beta` (production default) or `devnet`. Devnet has no market, so the scan reads the chain only; the **Try the sample wallet** button works in every mode and needs no network.

In demo mode market screens use labelled recorded snapshots and signing is switched off. The built-in sample wallet uses made-up holdings and a local walkthrough only; it does not make an RPC simulation request. A recorded wallet fixture's practice run builds and simulates the real transactions but cannot sign.

## Deploying

Vercel: set `COINGECKO_API_KEY`, `COINGECKO_BASE`, `COINGECKO_KEY_HEADER`, `SOLANA_RPC`, `NEXT_PUBLIC_CLUSTER=mainnet-beta`, `NEXT_PUBLIC_EXAMPLE_WALLET` as environment variables (the `COINGECKO_API_KEY` as sensitive). Leave `DEMO_MODE` unset. `.npmrc` sets `legacy-peer-deps` so the install resolves on Vercel.

## Safety rules (tested)

Never touch positions of $25 or more; never touch SOL/USDC/USDT; default is Keep; unpriced burns need a second confirmation; every transaction is simulated before signing; the wallet that signs must be the wallet that was scanned; accounts are re-read before signing; no keys on the server. See `src/lib/verdict.test.ts` and `src/lib/tx.test.ts`.

## Mainnet proof

<!-- TODO after the throwaway-wallet run: link the close + burn transactions and paste the lamports receipt. Nothing here is claimed until it exists. -->

_Pending: one real close and one real burn from a throwaway wallet, with explorer links._

## Licence

MIT. See `THIRD_PARTY_NOTICES.md` for dependencies and fonts.

## Appendix: extra tools and the SIH research (not the product thesis)

The story is Dusty the kabadiwala: weigh your junk fairly, sort it, hand it over on paper. `/chowk` holds the scam, privacy, label, attestation and sealing desks. [SIH_COVERAGE.md](docs/notes/SIH_COVERAGE.md) says honestly what each of 43 Smart India Hackathon statements became (12 built, 19 partial, 12 not built). Safaigiri borrows ideas from them; it does not solve them and is not affiliated with SIH.

## Before you buy (token check)

On every token page, three more CoinGecko onchain endpoints (`/tokens/{mint}/info`, `/top_holders`, `/trades`) feed a plain-language check: how concentrated ownership is (liquidity pools are not counted as whales), whether the creator can still print or freeze, and which way the last ~300 trades lean. Missing data is shown as unknown, never guessed, and a clean result is not a safety guarantee. Code: `src/lib/tokencheck.ts` (pure, tested), `src/lib/tokencheckservice.ts`, `/api/check/[mint]`.
