# Pitch, business thesis and hard questions

## The thesis in one paragraph

On Solana's long tail, **price is a quote, not a fill**. A wallet shows balance × last price, which silently assumes the whole bag can be sold at that price. It cannot: the pool's reserve is the real buyer, and a few hundred dollars into a $50k pool already moves the market by a tenth. As Solana adds more tokens and 24/7 tokenized stocks, nobody, human or AI agent, can audit pool depth, holder concentration and creator powers by hand before every swap. Safaigiri turns those raw facts into one answer (what a sale returns, or "no buyer") and then acts on-chain to clean up what is sellable, closeable or burnable, with hard safety rules.

## The two-sentence close (spoken)

"Solana traders and treasuries, and the AI agents trading for them, need to know what a sale returns before they buy, and no wallet tells them. Safaigiri is that pre-trade safety layer, built on CoinGecko's onchain depth, holder and creator data."

## Who pays next week

1. **Retail traders and DAO treasuries**: free tier; pay for alerts and saved watchlists ("your $12k bag is now a $4k exit").
2. **AI trading agents / bots**: pay per call for `GET /api/exit/{mint}?size=N` as a pre-trade guard. The endpoint already exists and returns a structured verdict.
3. **Wallets and aggregators**: embed the exit verdict and X-ray grade beside every token (white-label).

**Moat:** the published validation (calibration against Jupiter quotes, with the weak spots disclosed) and a refusal-first design. Competitors show price; we are the only one that says "we will not guess".

## Likely judge questions

**"Isn't this just CoinGecko charts re-skinned?"** No: CoinGecko gives pool reserves, trades and holders; the product is the *derived* quantity, realizable exit cash, plus the action. Chart price and exit value diverge by 8% at $300 on one token and by "no buyer" at $2,000. That divergence is the product.

**"How accurate is it?"** On a frozen-rules holdout (68 tokens, 147 scored rows) median error vs Jupiter quotes is 0.0 / 0.0 / 0.1 / 0.5 points at $10 / $100 / $1k / $10k; ranges for concentrated-liquidity pools held the measured haircut in 93 of 95 cases. Weak spots are published: we refuse a lot (31% of rows at $10), and only 64% of refusals were genuinely hard to sell. We would rather be early to say "can't tell" than confidently wrong.

**"Why not use Jupiter's quote?"** Jupiter quotes a route; it does not tell you the token has 64% in ten wallets, a freeze authority, or one-wallet wash trading, and it is not a pre-buy screen across a whole wallet. We use Jupiter as the sanity check in validation, not as the data source.

**"Is it read-only?"** No. Close and burn are real Solana transactions: built, simulated on the live chain, re-checked, then signed by the user's own wallet.

**"What stops it burning something valuable?"** Code-level rules with tests: nothing ≥ $25, never SOL/USDC/USDT, unpriced burns need a second confirmation, hold-to-confirm for burns, and the signer must match the scanned wallet.

**"Did you use the Analyst plan?"** Yes: `/onchain/pools/megafilter` is Analyst-only and powers `/scout`; plus wallet balances, top holders, info and trades. See `04-COINGECKO-USAGE.md`.

**"What was built during the hackathon?"** All of it (history starts 12 Dec). No template.

**"What's missing?"** Tokenized-stock peg drift versus equity prices, wallet PnL and trade-history analytics, in-app swaps (we hand off to Jupiter), and a mainnet transaction receipt. Next week's roadmap, in that order: agent API with keys → peg-drift for tokenized stocks → in-app split-order exits.
