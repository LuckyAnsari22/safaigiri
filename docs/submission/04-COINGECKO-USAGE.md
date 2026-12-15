# How CoinGecko API is used (technical proof for judges)

All calls are server-side with the Analyst key in `COINGECKO_API_KEY` (never sent to the browser). One shared client with retry, timeout and a 45-second cache: `src/lib/exitdata.ts` (`cgGet`).

## The chain

```
/onchain/pools/megafilter  ──►  which Solana pools are pumping and trading   (hype side)
        │ base token mint
        ▼
/onchain/networks/solana/tokens/{mint}/pools      reserves, DEX, fee, 24h volume, pool age
/onchain/simple/networks/solana/token_price/{mint} reference price
        │
        ▼
 Safaigiri exit model (liquidity-merging price impact)  ──►  "a $1,000 sale returns $X, Y% lost"   (reality side)
        │
        ├─ /onchain/networks/solana/tokens/{mint}/info         mint + freeze authority, holder count, honeypot flag
        ├─ /onchain/networks/solana/tokens/{mint}/top_holders  top-10 share, pools labelled and excluded
        └─ /onchain/networks/solana/tokens/{mint}/trades  and  /pools/{pool}/trades   sell pressure, wash-trade check
```

Wallet entry point: `/onchain/wallets/{address}/balances?networks=solana` (priced view of every token).

## Endpoint table

| Endpoint | Feature it powers | Code |
|---|---|---|
| `/onchain/pools/megafilter` (Analyst plan) | `/scout` "pumping tokens" (24h ≥ +20%, reserve ≥ $3k, volume ≥ $20k, sorted by volume, `include=base_token`) | `src/app/api/scout/route.ts` |
| `/onchain/search/pools` | `/scout` "tokenized stocks" (NVDAx, TSLAx, SPYx, AAPLx on Solana) | same |
| `/onchain/wallets/{address}/pnl`, `/onchain/networks/solana/wallets/{address}/trades` | Wallet record: realized vs paper PnL, top tokens, recent swaps | `src/app/api/wallet-record/route.ts` |
| `/onchain/wallets/{address}/balances` | Wallet scan, priced holdings | `src/lib/coingecko.ts` |
| `/onchain/networks/solana/tokens/{mint}/pools` | Reserves and DEX mix → exit model, gravity well, X-ray "pool depth" | `src/lib/exitdata.ts` |
| `/onchain/simple/networks/solana/token_price/{mint}` | Reference price | `src/lib/exitdata.ts` |
| `/onchain/networks/solana/tokens/{mint}/info` | Creator powers, holders, honeypot → X-ray shield 1–2 | `src/lib/tokencheckservice.ts` |
| `/onchain/networks/solana/tokens/{mint}/top_holders` | Whale spread → X-ray shield 2 | same |
| `/onchain/networks/solana/tokens/{mint}/trades`, `/pools/{pool}/trades` | Sell pressure → shield 4; one-wallet wash-trade rule | same |

Not used (so we do not claim them): wallet transfers, GT Score fields, RWA reference-price endpoints, webhooks, websockets.

## Why CoinGecko, specifically

The estimate needs four independent facts per token: **depth** (pool reserves across DEXs), **who holds it** (holder concentration), **what the creator can still do** (mint/freeze authority) and **which way trades lean**. Without one API you would stitch a DEX indexer, a holder indexer, a token-security scanner and a trade feed, each with its own token-id scheme. Here a single key and one token-id format feeds all four, which is what makes a per-token verdict possible in seconds.

## What is ours, not CoinGecko's

The exit model, the verdict rules, the shield thresholds, the grades (S 8 · A 7 · B 5–6 · D 3–4 · REKT 0–2) and every label are Safaigiri's estimates. The app says so on screen. Accuracy against Jupiter quotes is published in `VALIDATION.md`.

## Attribution

"Data by Coingecko API" (linked to https://www.coingecko.com/en/api with `utm_source=safaigiri&utm_medium=referral`) and "On-chain data provided by GeckoTerminal" (the guide's approved wording for onchain data) appear in the footer of every page that shows market or onchain data: `src/app/components/Attribution.tsx`. GeckoTerminal is credited as the pool-data source.

## Cost control

Per-IP and daily limits in `src/lib/guard.ts` protect the quota; `/scout` costs about 40 weighted calls per scan and is limited to 4 per minute per IP.
