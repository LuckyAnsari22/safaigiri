# Pitch, business thesis and hard questions

## The thesis in one paragraph

On Solana's long tail, **spot price is not an exit estimate**. A wallet can show balance multiplied by last price without accounting for the pool impact of selling at a chosen size. Safaigiri uses CoinGecko market data to estimate that impact, show the evidence, or refuse to guess. For small, low-value wallet clutter, it also provides a guarded close/burn flow. These are estimates, not quotes or guarantees of execution.

## The two-sentence close (spoken)

"Solana traders checking a long-tail position need to know whether the pool can support their intended exit size. Safaigiri estimates from CoinGecko pool data, shows the evidence, and says when it cannot support a reliable number."

## Who could use it next week

Long-tail Solana traders can compare estimated returns at different sale sizes before deciding what to do. Wallet owners can also inspect small holdings and empty token accounts. The project does not currently offer paid alerts, a paid API, automated trading, or an agent integration.

**Differentiator:** a size-dependent estimate, visible assumptions, explicit refusals, and a published comparison against Jupiter's indicative quotes. No exclusivity claim is made.

## Likely judge questions

**"Isn't this just CoinGecko charts re-skinned?"** CoinGecko provides the market data; Safaigiri's model estimates pool impact at a chosen size, explains the inputs, and refuses when it cannot estimate reliably. It is not an executable quote.

**"How accurate is it?"** The published validation compares one frozen-rules run against Jupiter's indicative quotes (68 tokens, 147 scored rows). It reports error by trade size, range coverage, refusal rate, and weak spots. It is not measured execution, and one sample is not a guarantee.

**"Why not use Jupiter's quote?"** Jupiter quotes a route for a specific swap. Safaigiri uses CoinGecko pool and token data to show an estimate and risk context across supported tokens. Jupiter is used as the independent reference in the published validation, not as the estimate source.

**"Is it read-only?"** Scanning is read-only. For cleanup, the app can build and simulate close/burn transactions, re-check accounts, and then request the user's signature. The author has not run a mainnet transaction; do not claim one was performed.

**"What stops it burning something valuable?"** Code-level rules with tests: nothing ≥ $25, never SOL/USDC/USDT, unpriced burns need a second confirmation, hold-to-confirm for burns, and the signer must match the scanned wallet.

**"Did you use the Analyst plan?"** Yes: `/onchain/pools/megafilter` is Analyst-only and powers `/scout`; plus wallet balances, top holders, info and trades. See `04-COINGECKO-USAGE.md`.

**"What was built during the hackathon?"** All of it (history starts 12 Dec). No template.

**"What's missing?"** No in-app swap execution, no equity-market reference for tokenized-stock premium/discount, and no author-run mainnet transaction proof. The public JSON endpoint is not a paid or supported agent API.
