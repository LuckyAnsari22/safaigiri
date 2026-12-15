# Claims ledger: say only what is built

The listing disqualifies "fabricated results" and "mock-ups without a working build". Judges run the repo. Every sentence in the video must be on the left side of this table.

## Safe to say (built, tested, live at https://safaigiri-39gdbm934-lucky-ansaris-projects.vercel.app)

| Claim | Proof |
|---|---|
| Price and market cap are not what a sale returns; we compute what a sale returns from live pool reserves | `/token/<mint>` Exit Check, `/demo` cases, `VALIDATION.md` |
| Chained CoinGecko Analyst calls: **megafilter → token pools → token price → info → top holders → trades** | `/scout`, `/token/<mint>`, `04-COINGECKO-USAGE.md` |
| Megafilter finds pumping Solana pools (24h ≥ +20%, volume, reserve); each is then re-priced for a $1,000 sale | `/scout` → "Scan pumping tokens" |
| Real tokenized stocks (NVDAx, TSLAx, SPYx, QQQx, AAPLx) run through the same exit engine, live | `/scout` → "Scan tokenized stocks"; `/token/Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh` |
| Creator powers (mint/freeze authority), top-10 holder share, pool depth, sell pressure shown as four shields with a grade | `/token/<mint>` X-ray |
| The engine refuses to guess when no buyer exists ("We will not guess") | `pat` at $2,000, `VYN` at $1,000 |
| Exit-estimate accuracy was tested against Jupiter quotes: median error 0.0 / 0.0 / 0.1 / 0.5 points at $10 / $100 / $1k / $10k; published weak spots included | `VALIDATION.md` |
| Wallet record: CoinGecko's own realized PnL and unrealized ("paper") PnL per wallet and token, plus recent swaps, shown above the verdict cards | Home → scan a live wallet → "Wallet record" (`/onchain/wallets/{address}/pnl`, `/onchain/networks/solana/wallets/{address}/trades`) |
| For a live or recorded-wallet flow, cleanup transactions are built and RPC-simulated, then re-checked before the user's wallet can sign; Safaigiri never sees keys | `src/lib/tx.ts`, live/recorded-wallet practice run |
| Hard guardrails: never touches positions ≥ $25, never SOL/USDC/USDT, wallet that signs = wallet scanned | `src/lib/verdict.ts`, tests |
| Sells are handed to Jupiter with a prefilled link | `src/app/api/jupiter/route.ts` |

## Do NOT say (not built; saying it risks disqualification)

| Tempting claim | Why not | Say instead |
|---|---|---|
| "Cross-wallet tracing", "execution-quality report" (fills vs market price) | We show one wallet's PnL and recent swaps. We do not compare fills with market price or trace across wallets. | "We start from the wallet's balances, PnL and trades, then chain pool, holder and trade data per token."|
| "Tokenized stock peg drift / weekend premium vs NASDAQ" | No equity-price source is wired. | "Tokenized stocks run through the same exit engine: NVDAx is deep, so a $50,000 sale loses about 3%." |
| "One click routes a safer swap via Jupiter / splits the order / makes a Blink" | We hand off to Jupiter with a link; no routing or Blink exists. | "One click closes or burns on-chain after a simulation, and the engine blocks or refuses risky exits." |
| "Ghost Cartel / cross-wallet dump trace" | Needs wallet trade-history endpoints we don't use. | Skip it. |
| "GT Score" | Not read by the app. | Skip it. We read mint/freeze authority and holder concentration. |
| "51 million tokens" as a number you verified | Not verified in this repo. | "CoinGecko's index of millions of tokens" and keep the attribution. |
| "Mainnet proof done" | Not done until you run it (see runbook, optional shot). | Show a live/recorded-wallet RPC simulation only if it ran. The built-in sample is a local walkthrough, not a chain simulation. |
| Any live number you did not just see on screen | Data drifts. | Read the number from the screen at record time. |

## Phrases that are exactly true

- "Wallets show a price. We show what a sale returns."
- "CoinGecko's pool reserves are the denominator; our model is the arithmetic. Where the pool is too thin, we say we can't tell."
- "We published where we are wrong." (`VALIDATION.md`: 64% refusal precision, wash-trade rule near coin-flip.)
