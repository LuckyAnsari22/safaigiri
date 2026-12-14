# Real data for the scenes

All numbers below come from the recorded CoinGecko snapshots in `fixtures/` (captured 11 Dec 2026, 15:52 UTC), not live data and not invented. The machine-readable version is `docs/scene-data.json`; regenerate it with `node scripts/scene-data.mjs`. On screen, label it **"recorded snapshot, 11 Dec 2026"** and show **"Powered by Coingecko API"**.

Exit sizes are the model's fixed curve points (log-spaced: $1, $2.85, $8, $23, $66, $187, $534, $1,520, $4,329, $12,328, $35,112, $100,000), so the example sizes are $66, $534 and $12,328, not round numbers.

## Scene 2 (the illusion): pick the token that shows a real gap

Displayed value is the size you hold at the market price. Exit value is Safaigiri's estimate at that size.

| Token | Holding (at market price) | Estimated exit | Haircut | Pool depth behind it (exit-grade reserves) | Verdict |
|---|---|---|---|---|---|
| **Bonk** (best for the visual) | $12,328 | **$11,850** | 3.88% | $660,067 across 12 pools | exit available, with a visible gap |
| Punch | $12,328 | $11,869 | 3.72% | $691,201 across 6 pools | same story |
| **pat** (best for "size matters") | $534 | $512 (3.97% haircut) | | $27,860 across 3 pools | at **$12,328** the app refuses: *POSITION_TOO_LARGE* |
| JUP | $12,328 | $12,161 | 1.36% | $2,287,237 across 12 pools | small gap: a "good" example |
| ANT | $12,328 | $12,234 | 0.76% | $5,250,695 across 12 pools | tiny gap |
| WBTC | $12,328 | $12,139 | 1.54% | $1,947,640 across 6 pools | small gap |

Honest framing: **for liquid tokens the three numbers barely differ at small sizes. The gap grows with size and with thin pools.** Do not animate a dramatic loss on JUP or ANT; use Bonk at $12,328 (displayed $12,328, market says $12,328, exit about $11,850) or pat to show a position that is too large. Estimates for concentrated-liquidity pools are ranges; read the range from `docs/scene-data.json` (`exitLowUsd` to `exitHighUsd`).

## Scene 3 (the investigation): the five cards, with real contents

Lit cards use real fields. Dark cards are what the data could not establish.

**Recommended card set:** Identity, Market, Liquidity (lit) and **Provenance, Holders (dark)**. A single token has no provenance (that needs a wallet's token account) and holder data is not used. The uncertainty is expressed by the dark cards themselves.

Example with **JUP** (`JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN`):

| Card | Real content |
|---|---|
| Identity | JUP · 6 decimals · SPL Token · no extensions · mint authority: no · freeze authority: no |
| Market | $0.1876 per token · as of 11 Dec 2026 15:52 UTC · CoinGecko onchain price |
| Liquidity | 12 exit-grade pools of 20 found · $2,287,237 in exit-grade reserves · 24h volume across pools in `scene-data.json` |
| Provenance | (dark) needs a wallet's token account |
| Holders | (dark) not used / not available |

Example for the **REVIEW** story, **VYN** (`7PS3hXEvq7qNJwC6oDUB941cjfkvqiw3MmeHf7isCxGP`):
- Identity: 6 decimals · SPL Token · no authorities.
- Market: price about 3.9e-8 USD.
- Liquidity: **one** pool, **$27** in reserves, yet $19.5M reported 24h volume; the pool is from 11 Dec 2026 12:14 UTC (about 3 hours old at capture).
- Result: every size returns **PRICE_DISAGREEMENT**: "Pools disagree about this token's price, so a single estimate would be misleading." This is the **REVIEW** scene.

## Scene 4 (the decision): which token goes in which bay (from these fixtures only)

| Bay | Example in the fixtures | Why |
|---|---|---|
| EXIT | Bonk, JUP, ANT, Punch, WBTC (at the sizes above) | a real exit exists, with a haircut |
| REVIEW | **VYN**, and **pat** at $12,328 | refusals: price disagreement; position too large |
| KEEP, CLOSE, BURN | **not in the token fixtures** | these depend on the wallet (balance zero, protected assets, unpriced tokens), so they need the wallet scan |

## Scene 7 (the final state): the counters need a wallet

The counters are *decided*, *to review* and *rent reclaimed*. They are computed from a **scanned wallet**: decided = tokens with a verdict other than refusal; to review = refusals and unknowns; rent reclaimed = the actual SOL returned by a confirmed close transaction (from the receipt). **There is no wallet fixture, so I cannot give you real values, and I will not make them up.** Send the throwaway wallet's public address and I will record the fixture and add a `wallet` block to `docs/scene-data.json`; the "reclaimed" counter only fills after you sign and confirm a real close.

Until then, build the video plate without numbers (as your prompts already do) and add counters in code later.

## Notes on your two generation prompts

- Scene 7 prompt: fine as a background plate. Keep it numberless; counters are live UI on top. One change: "glows steadily with mint light" should still work if the UI is in Quiet or reduced-motion mode, so export a still last frame as the poster.
- Scene 3 prompt: fine. But the "dark green background" does not match the current cream and pastel skin; either tell the generator the real palette (cream `#fff3d6`, ink `#1b1b1b`) or I will switch that section to a dark theme. Decide before generating, otherwise the plate will clash.
- Reference image: use `public/assets/mascot/dusty.svg` exported to PNG (transparent, 1024x1024) as the Dusty reference, and a screenshot of the current jar. Say so in the generator and check that the character stays the same across frames.
