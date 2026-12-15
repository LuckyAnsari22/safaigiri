# Verified API facts (probe run 2026-12-11)
- Key works on https://pro-api.coingecko.com/api/v3 with header x-cg-pro-api-key. 500 req/min, 500k credits.
- Wallet balances: GET /onchain/wallets/{address}/balances?networks=solana -> data.attributes.balances[] with address, name, symbol, decimals, balance, price_usd, value_usd, coingecko_coin_id.
- Wallet PnL: GET /onchain/wallets/{address}/pnl?networks=solana works. /transfers and /trades paths 404 (not found at these paths).
- Token pools: GET /onchain/networks/solana/tokens/{addr}/pools -> reserve_in_usd present for 8/8 sampled new tokens.
- Token info: .../tokens/{addr}/info -> mint_authority / freeze_authority ("yes"/"no"/null); holders.count was null for new tokens.
- No 429 in 60 sequential /ping calls (24s).

# Jupiter (tested 2026-12-11, no key)
- GET https://lite-api.jup.ag/swap/v1/quote and https://api.jup.ag/swap/v1/quote both answered 200 keyless (outAmount, priceImpactPct, routePlan).
- api.jup.ag/swap/v2/build also answered keyless in a single test. quote-api.jup.ag/v6 did not connect.
- Validation uses lite-api v1 quote, token -> USDC, throttled to ~1 request/second.
