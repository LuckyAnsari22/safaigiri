# Submission kit (not part of the app)

Deadline: **Tue 15 Dec 2026 15:00 IST target**; hard stop Wed 16 Dec 05:29 IST (15 Dec 23:59 UTC). Submitting through Superteam Earn; map these to the form fields when it opens.

## Fields
- **Project name:** Safaigiri
- **Track:** Consumer (one project, one track)
- **One line:** Paste a Solana wallet and see, token by token, what to sell, close, burn or keep, with the evidence and a signed cleanup.
- **Live demo URL:** _after Vercel deploy_
- **GitHub URL:** _after you create the public repo_
- **Video URL:** _YouTube unlisted, test logged out_
- **X post link:** _tag organisers only where true ("built with CoinGecko data"); never imply partnership_
- **How CoinGecko data is used (paste):** Wallet balances, per-token pool reserves, fees, volumes, pool ages and token prices from the CoinGecko Onchain API drive every verdict and the exit-value estimate. Safaigiri merges exit-grade pools into one model, returns a range for concentrated pools, and refuses to guess when data is thin. Estimates are validated against Jupiter quotes and published, including failures.

## Demo video script (<= 3:00, record at 1080p, voice-over separately, captions on)
| Time | Show | Say |
|---|---|---|
| 0:00-0:15 | A real wallet with many tokens, mostly cents | "Which of these can you actually sell?" |
| 0:15-0:45 | Paste address, scan, grouped verdict cards, dust budget | "Each token gets a verdict and the evidence." |
| 0:45-1:30 | Exit Check slider, haircut meter, Jupiter overlay, a "We will not guess" card | "At $100 you lose X%, at $10,000 Y%. The green ring is Jupiter." |
| 1:30-2:20 | Practice run, hold-to-confirm burn, sign, receipt, explorer link | "This is a real mainnet transaction. The SOL matches to the lamport." |
| 2:20-3:00 | /validation, worst tokens, known limits, attribution | "Median error is 0.0 at $100. Here is where it fails." |

Fill X/Y from the live app on the day. Claim nothing you did not measure.

## Build-in-public posts (IST)
Sat 12 Dec evening: scan clip. Sun 13: size curve. Mon 14: validation table with worst tokens. Mon night: mainnet proof. Tue 15 after submitting: launch post.

## Pre-submission checklist
- [ ] Secret scan of tree and git history; **rotate the CoinGecko key** (it was pasted in chat)
- [ ] `.env` not committed; `.env.example` names only
- [ ] Fresh clone: `npm ci --legacy-peer-deps && npm run demo` works with no key
- [ ] Live link opens logged out, in a private window, on a phone
- [ ] Attribution visible on every data page
- [ ] `VALIDATION.md` regenerated; README caveat kept
- [ ] Real mainnet transaction links in README; screenshots from the live build
- [ ] Form fields filled; video plays logged out; submitted 8+ hours early
