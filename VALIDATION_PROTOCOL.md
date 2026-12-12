# Validation protocol (written before any result was seen, 2026-12-11)

Goal: measure how far Safaigiri's exit estimate is from what Jupiter would actually quote, and publish it, failures included.

## Sample (fixed rule)
- Source: CoinGecko megafilter, `networks=solana`, `sort=h24_volume_usd_desc`, pages 1-3 per band.
- Three reserve bands: under $50k (from $5k), $50k-$500k, $500k-$5M. Target 20 tokens per band.
- A token counts only if one pool pairs it with SOL, USDC or USDT. The token is the non-SOL/USDC/USDT side.
- Within a band, pick round-robin across DEX ids so at least three DEXes appear. No hand-picking.
- Stress set: up to 10 tokens from the newest pools (1 to 24 hours old). These are expected to be hard or refused.
- The run records the timestamp, the exact list of tokens and the DEX of each.

## Measurement
- Sizes: $10, $100, $1,000, $10,000 (refusals by the engine are recorded as refusals, not dropped).
- Jupiter reference: `lite-api.jup.ag/swap/v1/quote`, token -> USDC, slippage 50 bps. Token amount = size / CoinGecko price, converted with on-chain decimals.
- Measured haircut(s) = 1 - (out(s)/s) / (out($10)/$10), so a CoinGecko/Jupiter price-basis difference cancels out.
- Predicted haircut uses the same relative form with the engine's own output at s and at $10.
- Jupiter is queried within seconds of the CoinGecko pull for the same token.
- Single pass in this first run. A three-pass median (5 minutes apart) is a later improvement.

## Metrics published
Per size and per method (R1 point / R3 interval): n, median and 90th percentile absolute error in percentage points of haircut, signed bias, interval coverage, refusal rate, refusal precision. Plus the ten worst tokens and the full scatter.

## Not claimed
- Quotes are indicative, not executed trades.
- Sizes above 20% of the pool's hard side are refused, not estimated.
- Trade-based checks (R2), exact bin/tick simulation and executed-trade comparison are not part of this run.

## Amendments (made AFTER seeing the first full run, 2026-12-11)
The first full run (`validation/raw-2026-12-11T15-32-10-718Z.json`, 63 tokens) is kept unchanged as the record. It showed two things the protocol did not anticipate:

1. **Broken Jupiter baselines.** For six rows on three day-old pumpswap tokens we predicted about a 5% haircut but Jupiter implied 87-99%. Investigating one token, Jupiter's own $10 quote returned about $0.03 (price impact 1.0), routed through a near-empty Meteora pool, so the "relative to the $10 quote" measure compared against a broken baseline. That is a reference failure, not an estimator failure. New rule: record `jupiterBaselineGap = 1 - Jupiter out($10)/$10`; a row is scored as "reliable" only if that gap is at most 25%. Excluded rows are counted and shown, and an unfiltered table is published beside the filtered one.
2. **Freeze-authority refusals.** 72 of 132 refusals (55%) were the freeze-authority rule, mostly on large healthy tokens, giving 31% refusal precision. A freeze authority does not change AMM depth, so it is now a warning attached to the estimate, not a refusal. Verdicts for Safaigiri still treat a freeze-authority token cautiously.

Both changes were made after looking at results, so the second run is not a clean out-of-sample test of the amended rules. Say so wherever the numbers are quoted.

## Holdout run (rules frozen)

Written before the run, 2026-12-11. After the amendments above, one more rule was added: a wash-trading check (R2). For a token's deepest exit-grade pool it takes the latest 300 trades from CoinGecko, and if one signing address accounts for more than 50% of the volume, the engine refuses with ANOMALOUS_VOLUME (needs at least 30 trades; otherwise the check is skipped).

Rules, thresholds and the reliable-baseline filter (Jupiter's $10 quote within 25% of spot) are now **frozen**. The holdout run uses: `HOLDOUT=1 npx tsx scripts/validate.mts 20 10 4`, which excludes every token that appears in any earlier raw file and samples megafilter pages 4-6 (and new_pools page 4) of the same ranking. Nothing may be changed after seeing its results; if something is wrong it is reported as a failure, not tuned away. This run is the only one in this project that is out-of-sample for the final rules.
