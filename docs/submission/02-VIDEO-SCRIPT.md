# 3-minute demo video: script (v2, synced to the live build)

**Title (YouTube/Loom):** *Safaigiri: a price tag is not a buyer. See what a Solana token really sells for, powered by CoinGecko's Analyst onchain API.*

**Structure (a pitch, not a tour):** Problem → Insight → Proof (3 live demos) → Action on Solana → Why CoinGecko → Business → Call to action. Every spoken line is matched to a screen that exists in https://safaigiri.vercel.app. Read live numbers off the screen; the numbers in [brackets] are 15 Dec examples.

**Rules for the voice:** one idea per sentence. Say the number, then the consequence. No filler ("so basically", "um"), no apologies, no hedges on what is built. Pace ~140 wpm. Total spoken: ~410 words.

---

## Run sheet (time · screen · say)

### 0:00–0:15 · PROBLEM + HOOK
**Screen:** Fresh load of the site. The sniper-scope film hops across thousands of dots, red `[REJECTED]` labels, locks on the target: *TARGET LOCKED · JUP · $5,000 sale returns $4,963 · live*. (Clear `safaigiri.booted` first.)
**Say:**
> "Your Solana wallet says your token is worth a number. That number assumes someone will pay it. On the long tail, nobody does. Wallets show price. We show **what a sale actually returns**."

### 0:15–0:55 · THE GAP (one token, side by side)
**Screen:** `/token/A3H3…` (pat). Top: price and pools (the surface). Scroll to **X-ray shields**: *Whale trap · top 10 hold 64%*, *Puddle · $6.7k pool depth*, *Leaning sell · 54%*, *Unbreakable · mint and freeze gone*, **grade D**. Then **Liquidity Lab**: drag the slider $100 → $300 → $2,000. The **gravity well** ship spirals in; the **heartbeat** goes jagged; at $2,000 the card reads *We will not guess*.
**Say:**
> "Here's a real token. On the surface: a price, twenty pools, over a thousand holders. All accurate CoinGecko data. Now the reality. Four shields: the creator can't rug it. But ten wallets own **sixty-four percent**, and only about **six thousand seven hundred dollars** of pool is deep enough to sell into.
> Sell **three hundred dollars**: you get **$275**. Sell **two thousand**: **no buyer**. The engine says, 'We will not guess.' Paper value versus cash you can actually take out."

### 0:55–1:35 · SCALE: THE CHAINED ANALYST PIPELINE
**Screen:** `/scout` → **Scan pumping tokens**. Table fills: *24h %, market cap, pool reserve, Sell $1,000 returns, Lost*. Stop the cursor on a *no buyer* row [HAMX +837%].
**Say:**
> "One token is a story. Now the whole market, live. We chain CoinGecko's Analyst API: **megafilter** finds every Solana pool pumping over twenty percent with real volume. Then per token: **pools, price, creator authorities, top holders and trade flow**, plus the wallet's own PnL and trades. Our model prices a one-thousand-dollar exit.
> Left side, hype. Right side, reality. [HAMX] is up [eight hundred and thirty-seven] percent, and **there is no buyer**. That's four indexers' worth of data, from one key."

### 1:35–2:00 · REAL TOKENIZED STOCKS
**Screen:** **Scan tokenized stocks** → rows NVDAx, TSLAx, SPYx, QQQx. Open NVDAx, slider to $50,000 [≈3% lost].
**Say:**
> "Same engine, Wall Street tokens, live: NVDAx, TSLAx, SPYx. A **fifty-thousand-dollar** NVDAx sale loses about **three percent**. Deep pools. Pass. Same rules, so you can see which token you can leave, and which one is a trap."

### 2:00–2:30 · ACTION ON SOLANA (not read-only)
**Screen:** Home → paste `CVMoX6Hj…` (public wallet) → **Scan wallet** → **Wallet record** tiles (realized vs paper PnL from CoinGecko's wallet PnL endpoint) → verdict chips (close / exit / keep) → **Practice run (nothing is signed)** → simulated transactions + SOL reclaimed. Brief cut to **Spot the trap** (flip two cards) as a one-second gamified beat.
**Say:**
> "Here is that wallet's CoinGecko record: **realized profit, plus four thousand nine hundred ninety-one dollars. Paper loss, minus three thousand eight hundred.** Paper again. Warnings are cheap, so we act. This real wallet has twenty-one token accounts. Eighteen are empty. Safaigiri builds the close-account transactions and **simulates them on the live chain**. Your wallet signs; we never see a key. Hard rules: nothing over twenty-five dollars, never SOL or USDC, unpriced burns need a second confirmation. One click: rent back."

### 2:30–2:45 · TRUST
**Screen:** `VALIDATION.md` on GitHub (the error table), then back.
**Say:**
> "And the numbers are tested: against live Jupiter quotes, median error is **zero point one points at a thousand dollars, half a point at ten thousand.** We published where we're wrong."

### 2:45–3:00 · WHO USES IT + CLOSE
**Screen:** Footer: **Data by Coingecko API**. Then the repo/README.
**Say:**
> "Next week: Solana traders and treasuries sizing an exit before they buy, and AI trading agents that need a pre-trade safety check they can call. **A price tag is not a buyer.** Safaigiri. Data by CoinGecko API."

---

## Feature coverage (what the video proves)

| Judge criterion | Where it lands | Time |
|---|---|---|
| Usefulness: "would someone use it next week?" | Problem hook, exit-before-buy, agent API close | 0:00, 2:45 |
| CoinGecko data at work | Shields, Lab slider, megafilter chain, stocks | 0:15–2:00 |
| Execution: works end to end | Live scan → verdicts → practice run | 2:00 |
| Solana integration | Real token accounts, simulated close/burn, wallet signs | 2:00 |
| Design and demo | Scope film, gravity well, heartbeat, grade D, flip cards | 0:00–2:30 |
| Compliance | "Data by Coingecko API" shown + spoken at the end | 2:45 |

## If you run long, cut in this order
1. The trust beat (2:30–2:45), but keep one sentence on `VALIDATION.md`.
2. The Spot-the-trap flip.
3. TSLAx/SPYx names (keep NVDAx).
**Never cut:** the $275 → "no buyer" moment, the megafilter chain, the practice run, the attribution line.

## Do not say (not built)
Execution-quality (fill vs market) analytics, cross-wallet tracing, tokenized-stock peg drift, Jupiter safe-routing, Blinks, "GT Score", "mainnet proof" (unless you ran it). See `07-CLAIMS-LEDGER.md`.

## Delivery
- Start on the visual, no face-cam intro. Say the dollar figure and the percentage every time.
- Pause 0.5 s after "no buyer" (twice). Smile-voice on the hook, flat and certain on numbers.
- 1920×1080, zoom 100%, HUD dock collapsed (▲), sound effects off, notifications off. Voice live over the screen.
- Practise twice with a timer; target 2:50, never above 3:00.
