# Pitch and 3-minute demo script

Positioning: **the asset accountability layer for Solana wallets.** *Every asset deserves a decision. Every decision deserves evidence.*

Rule for the video: show only what runs. Everything marked **[needs you]** must be done on a real wallet before recording, or cut from the script.

## Judges' likely questions, with the honest answer

| Question | Answer from this repo | Gap |
|---|---|---|
| Why can't a wallet do this? | Wallets show balance and spot price; Safaigiri estimates the executable exit at your size from pool reserves and refuses when it cannot. | None of this is novel infrastructure; the value is the combination and the refusals. |
| Why CoinGecko? | The verdict depends on it: balances, pool reserves/volume, token price and recent trades decide exit / close / burn / review, and the holder, creator-power and trade-flow check. Remove the data and no verdict is produced. | OHLCV and holder data are not used. Do not claim them. |
| Why Solana? | Reads every token account and its rent, builds `burnChecked` + `closeAccount`, simulates, wallet signs, receipt checked by signature. | **No mainnet transaction yet [needs you].** |
| How accurate? | `VALIDATION.md`: holdout vs live Jupiter quotes, with the worst misses and the refusal rate (31% to 57%). | Estimates, not quotes. |
| What if it is wrong? | "We will not guess" refusals, ranges for concentrated liquidity, NFT-like tokens kept, hold-to-confirm, simulation, re-read before signing. | |
| What if the transaction fails? | Simulation first; polling confirmation; failure message. | Failure path only unit-tested. |
| Can I verify the result? | Receipt JSON and `/verify?sig=` re-read the chain. | Not yet run on a real signature **[needs you]**. |
| Can a beginner use it? | Rent 101 (60 seconds), plain-language reasons, Hinglish toggle. | No real-phone test yet **[needs you]**. |

## Script (about 170 s)

**0:00 Hook (20 s).** Open a wallet in any wallet app: tokens, a portfolio number. "This shows what is there. It does not tell you what it means: can you sell it, where did it come from, what is it costing you?"

**0:20 Problem (20 s).** Airdrops, experiments, dead tokens, empty accounts holding rent. Decisions with no evidence, and burning cannot be undone.

**0:40 Reality (35 s).** Paste the wallet **[needs the example wallet]**. Show the scan: each token with a verdict. Open one token: Exit Check slider, "if you sold $X you would get about $Y", haircut, the range for concentrated pools. Then open a token where it says **"We will not guess"** and why. Say once: data by CoinGecko; the model is ours and labelled as an estimate.

**Add inside Reality (10 s).** On a token page, read the "Before you buy" card: ownership concentration, whether the creator can still print or freeze, and which way recent trades lean. Say once: it shows unknown when CoinGecko has no data, and a clean result is not a guarantee. This is the track's own pre-swap-check idea, done for newcomers.

**Verdict words.** Five verdicts: keep, exit, close, burn, review. Say that only close and burn can ever touch the wallet, and review means we could not decide safely.

**1:15 Provenance and decision (25 s).** On one token open "Where did this come from?" and "Why this verdict?" Show the evidence and the capture time. Mention that an NFT-like token is always kept.

**1:40 Assurance (30 s).** Practice run: real transactions built and simulated, nothing signed. Then, on the real wallet **[needs you]**, close empty accounts: wallet popup, you sign.

**2:10 Ledger (25 s).** Receipt: SOL measured versus expected, "check it yourself" opens `/verify` for the signature **[needs a real signature]**.

**2:35 Close (15 s).** "Know what you own. Know what it is worth. Know what you can safely do." Show repo and live link.

## Do not say
- "Comprehensive fraud detection": the scam desk is a short list of patterns.
- "AI-powered" unless you point at a model; the engine is rules and a pool formula.
- "Verified on mainnet" until you have done it.
- Anything about the 43 SIH problem statements. They live in `SIH_COVERAGE.md` as an appendix.

## Not built (direction only)
Continuous monitoring, portfolio intelligence, OHLCV-based behaviour.
