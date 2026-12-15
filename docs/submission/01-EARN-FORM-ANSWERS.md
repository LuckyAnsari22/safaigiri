# Earn form: copy-paste answers

**Track to enter: Trading & Financial Markets.** Reason: the listing says "If it's a tool for trading or managing money … enter Trading", its lens is "are the numbers right, and is the risk handled?", and Safaigiri's strongest asset is a *published validation* of its numbers against Jupiter (`VALIDATION.md`) plus hard risk guardrails. (Consumer is the alternative if you prefer the "new to crypto" lens; one project, one track only.)

## Fields

| Field | Answer |
|---|---|
| Project name | **Safaigiri** (सफ़ाईगिरी) |
| One-liner | A price tag is not a buyer: Safaigiri shows what a Solana token would really return if you sold it today, and cleans up what can't be sold. |
| Live demo | https://safaigiri.vercel.app |
| GitHub (public) | https://github.com/LuckyAnsari22/safaigiri |
| Demo video (≤3 min) | **`<paste public link>`** |
| Team | Lucky Ansari (GitHub: LuckyAnsari22), X: **`<your @handle>`**. Solo team. *(If a teammate joins before you submit, add their name and X handle here and in the README.)* |

## Role of the CoinGecko API (paste)

> CoinGecko's Analyst onchain API is the product's data layer, not a decoration. A chain of calls runs per token: **`/onchain/pools/megafilter`** finds Solana pools that are pumping and trading; **`/tokens/{mint}/pools`** and **`token_price`** give reserve depth across DEXs; **`/info`** gives mint and freeze authority and holder count; **`/top_holders`** gives concentration (liquidity pools excluded); **`/trades`** gives which way recent flow leans; and **`/wallets/{address}/balances`** prices a whole wallet. Safaigiri's model turns those into one number: what a sale of a given size actually returns, or "we will not guess" when no buyer exists. Tokenized stocks (NVDAx, TSLAx, SPYx) run through the same pipeline. Without one unified API this would need four separate indexers. "Data by Coingecko API" is shown on every data page.

## How Solana is used (paste)

> The wallet scan reads every SPL Token and Token-2022 account and its rent over RPC, plus each mint's authorities and extensions, from chain. Cleanup is real execution: Safaigiri builds `burnChecked` and `closeAccount` transactions, **simulates them against the live chain**, re-reads the accounts immediately before signing, and the user's own wallet signs (we never hold keys). Guardrails are enforced in code and tests: never touch a position of $25 or more, never SOL/USDC/USDT, the signing wallet must be the scanned wallet. Sells are handed to Jupiter with a prefilled route. Exit values come from onchain pool reserves.

## What was built from 1 Dec (paste)

> New project started for this hackathon; git history begins on 12 Dec 2026. Everything in the repo was written after that date: exit-value engine, wallet scan, five-verdict rules, transaction builder and simulator, Before-you-buy X-ray (four shields, S/A/B/D/REKT grade), the megafilter "Hype vs Reality" scout, the receipt verifier, a published accuracy study against Jupiter quotes, and the interface. Not a template or Builder Kit recipe.

## Next-week utility (paste, 2 sentences)

> Solana traders and treasuries sizing an exit before they buy a long-tail token, and AI trading agents that need a callable pre-trade safety check, will use it next week: every swap on a thin token starts with "can I get out?", and no wallet answers it. Safaigiri answers it with CoinGecko's pool depth, holder and creator data, and then acts on-chain to clean up what can't be sold.

## Before you press Submit

- [ ] Video link opens in a private window.
- [ ] README links table filled (live demo, video).
- [ ] `git log -p -S"<your key>"` returns nothing (already verified once).
- [ ] You have not entered this project in another track.
