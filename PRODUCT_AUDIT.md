# Safaigiri: product audit and winning plan (report only, no code changed)

Written 14 Dec 2026. Submission closes 15 Dec 23:59 UTC (16 Dec 05:29 IST). Nothing in the repo was changed for this audit except adding this file, which is not committed.

## 0. How this audit was done, and its limits

- **Read in full:** `coingecko.ts`, `exitdata.ts`, `exitservice.ts`, `scan.ts`, `rpc.ts`, `tx.ts`, `verdict.ts`, `engine/exit.ts`, `cleanup.tsx`, `page.tsx`, both API routes I opened (`scan`, `jupiter`), `TokenCard.tsx`, the devnet test.
- **Read in part:** `ExitCheck.tsx` (first 40 lines plus greps), `VALIDATION.md` (header and first tables), `DOCUMENTATION.md` (engine section).
- **Not read:** `GameProvider`, `GameUI`, the hero and 3D files, `/api/exit`, `/api/og`, `scripts/*`, the validation page. Claims about them come from earlier sessions and are marked "unverified now".
- **Run now:** `npx vitest run` → 72 passed, 1 skipped (the devnet test). I did not run the app, a build, a browser check, Lighthouse or a screen reader.
- **Not possible from here:** testing with a real wallet, a mainnet transaction, a phone, or a live CoinGecko call (I did not spend the key).

I did not trust the existing documentation. Where code and docs disagree, section 1 says so, including mistakes in documents I wrote earlier.

---

## 1. Part 1. What is actually implemented

### 1.1 Verified in code

| Area | Status | Evidence |
|---|---|---|
| Wallet scan | **Real, live path** | `scan.ts`: CoinGecko `/onchain/wallets/{addr}/balances` plus RPC `getTokenAccountsByOwner` for SPL Token and Token-2022 (exact rent in lamports per account) |
| Per-token market data | **Real, live path** | `exitdata.ts`: CoinGecko `/onchain/networks/solana/tokens/{mint}/pools`, `/onchain/simple/networks/solana/token_price/{mint}`, and `/pools/{pool}/trades` for the deepest pool; RPC `getAccountInfo` for decimals, extensions and authorities |
| Exit engine | **Real** | `engine/exit.ts`: R1 constant-product merge, R3 interval for concentrated pools, R4 refusals. 72 tests pass |
| Verdicts | **Real** | `verdict.ts`: close, sell, burn, keep with a rule id and reason for each |
| Transaction build | **Real** | `tx.ts`: `burnChecked` + `closeAccount` only, batched (10 closes or 5 burns per transaction) |
| Simulation | **Real** | `simulate()` runs before the checkpoint is shown; failure blocks signing |
| Stale-account check | **Real** | `cleanup.tsx` re-reads every account just before signing and aborts on change |
| Signing guard | **Real** | Signing only when the connected wallet equals the scanned wallet and the data is not a fixture |
| Burn guard | **Real** | Hold-to-confirm (1.2 s) or a checkbox alternative; unpriced burns need a second tick |
| Receipt | **Real, on screen only** | Measured net SOL from balance before and after, fees from `getTransaction`, explorer links |
| Game layer | Real (not re-read now) | `game.test.ts` guardrail tests pass |
| CoinGecko attribution | Present | Footers on the home, token and validation pages |
| API key handling | **Server-side only** | The key is read in `exitdata.ts` only. Client files import server modules as `import type` only |

### 1.2 Partly implemented or inconsistent

1. **"Sell" has no sell path.** The home page says "A real exit exists. Sells open in Jupiter." I found no link to Jupiter anywhere in `src`. Verdict "sell" is advice only. The claim is false as written.
2. **R2 does not exist.** `types.ts` lists `R2_trades`, but the engine never returns it. `DOCUMENTATION.md` says "Trade-based estimation (R2) … complete the set". That sentence is wrong (my error). Dead code: refusal reasons `TOO_FEW_TRADES` and `FREEZE_AUTHORITY` are never produced, and a comment in `exitdata.ts` says the trade check is "not built yet" although `attachAnomaly` builds it.
3. **Receipts cannot be re-opened.** Nothing is stored or re-read from chain after the screen closes. "Verifiable" today means "links to explorer".
4. **Validation measures agreement with Jupiter's indicative quotes, not executed trades.** 95 of the 147 scored rows are R3 intervals. The numbers in `VALIDATION.md` are from a run on 11 Dec; I did not re-run them.
5. **Hinglish** exists only as the tagline. There are no Hinglish explanations.

### 1.3 Untested against reality

- No mainnet close or burn has been signed. The only chain proof is the devnet test in `tx.test.ts`, which is skipped by default; I did not run it now.
- No real wallet (Phantom, Solflare, Backpack, Ledger) has been tried.
- No wallet scan has been shown on screen with live data: there is **no scan fixture** (see 1.4).

### 1.4 Real versus fixture data

- **Live (needs `COINGECKO_API_KEY`, which expires 31 Dec 2026):** everything in 1.1.
- **Fixtures:** 7 token snapshots (`fixtures/exit-*.json`, all captured 11 Dec 2026). **There are zero wallet fixtures** (`scan-*.json`). Without a key, `scanWallet` throws "no recorded snapshot for this wallet", and the "Try an example" button only appears if `NEXT_PUBLIC_EXAMPLE_WALLET` is set (it is not). So `npm run demo` can show token pages but **cannot scan any wallet**. This is the most serious gap for the "runnable from the README" criterion.
- **No fabricated market data found.** Missing data becomes "keep" or a refusal. Unpriced shows as "unpriced".

### 1.5 Safety defects found in code (not yet reproduced on a wallet)

| # | Defect | Why it matters |
|---|---|---|
| S1 | **No NFT or receipt-token guard.** `verdict.ts` has no check for decimals 0, supply 1, LP or receipt tokens. A token with no price and no pool becomes `BURN_UNPRICED_NO_POOL` | A user's NFT (a standard token account with 1 unit) could be offered for burning, with only a tick-box between them and loss |
| S2 | **Transactions are signed up to minutes after they were built.** The blockhash is fetched in `prepare()`, signing happens later | A slow reader signs a transaction that expires; it "did not confirm". The failure is handled, but it is confusing and wastes the user's trust |
| S3 | **`signAllTransactions` is required** and the send handler silently returns if the wallet lacks it | Some wallets, including hardware ones, may not offer it. I could not verify which. The user sees nothing |
| S4 | **No rate limit on `/api/scan`.** One scan makes up to about 240 CoinGecko calls (3 per candidate, 80 candidates) plus RPC | On a public deploy anyone can drain the API quota; one cached 45 s window does not stop it |
| S5 | Server RPC defaults to the public Solana endpoint | Rate-limited; scans of busy wallets may fail |

---

## 2. Part 2. SIH traceability matrix (all 43)

Source: `SIH_RESEARCH.md`. Titles are as published. "Class" is what the statement is to the product:

- **DIRECT**: the product already does its core.
- **ADAPTED**: a technique reused in a new form.
- **SUPPORTING**: helps one part of the product.
- **REFERENCE**: an idea only.
- **OUT**: out of scope or rejected.

"Change" is the priority from section 8. **Only 13 of the 43 have any basis in code today: 6 clearly yes (25038, 1722, 1660, 25009, 25075, 26238) and 7 partly (26146, 25205, 26102, 26229, 26091, 25059, 26045). I claim none of the other 30 as implemented.** Rows marked "title only" were never read beyond the title.

| # | SIH ID | Title (as published) | Tier | Shared capability | In the code today (verified) | Class | Change |
|---|---|---|---|---|---|---|---|
| 1 | SIH26182 | Automated Attribution of Unknown Cryptocurrency Wallets to Nearest Virtual Asset Service Providers (VASPs) through Blockchain Intelligence APIs | 1 | address attribution with confidence | None. No address labelling exists. | ADAPTED (program labels only; never exchange attribution) | P2 |
| 2 | SIH26183 | Real-Time Identification of Fraud-Linked Cryptocurrency Exchanges from Victim-Reported Suspect Wallet Addresses through Automated Blockchain Analytics | 1 | fraud-linked address / dust pattern detection | None for senders. Only a single-sender share check on pool trades (wash-trade guard). | ADAPTED (dust and poisoning rules) | P1 |
| 3 | SIH1675 | Software solution to identify the end receiver of a cryptocurrency transaction | 1 | transaction trail to origin | None. | ADAPTED (provenance card: first inbound transfer) | P1 |
| 4 | SIH26146 | AI-Powered Monitoring & Analysis of Bitcoin Transaction Traffic | 1 | explainable anomaly flags | Partial. Every verdict shows rule id, method, assumptions; one anomaly rule (trade concentration). | DIRECT for explainability; anomaly part SUPPORTING | P0 (polish only) |
| 5 | SIH25228 | Cryptocurrency address collection and categorization system | 1 | address categorisation (title only) | None. | REFERENCE | P2 |
| 6 | SIH26125 | Blockchain-Based Secure Platform for Identity,Access Control, and Digital Asset Management | 1 | decentralised identity, NFT ownership | None, and not wanted: the wallet signature is the identity. | OUT | Reject |
| 7 | SIH25038 | Blockchain-Based Blue Carbon Registry and MRV System | 1 | measure-report-verify | Yes. Receipt compares measured net SOL to the estimate. | ADAPTED (built) | P0 (verify on mainnet) |
| 8 | SIH26151 | Dark web threat actor de-anonymization | 2 | de-anonymisation | None. | OUT (privacy risk) | Reject |
| 9 | SIH26189 | AI-Powered Criminal Network Analysis System | 2 | graph analytics on networks | None. | REFERENCE | P2 |
| 10 | SIH26184 | Development of a Predictive Analytics Framework for Cybercrime Complaints to Forecast Likely Cash Withdrawal Locations in Advance, Enabling Generation of Actionable Intelligence for Timely and Proactive Cybercrime Intervention. | 2 | forecast from complaint data | None. | OUT | Reject |
| 11 | SIH26104 | AI-Powered Real-Time Detection and Prevention of Voice Cloning Impersonation Attacks | 2 | scam awareness (voice clone) | None. | REFERENCE (education card text) | P2 |
| 12 | SIH26106 | AI-Powered Email Threat Detection, GeoLocation and Forensic Intelligence Platform | 2 | phishing awareness | None. | REFERENCE (education card text) | P1 |
| 13 | SIH25159 | Real-Time AI/ML-Based Phishing Detection and Prevention System. | 2 | phishing detection (title only) | None. | REFERENCE | P2 |
| 14 | SIH25205 | Cybersecurity Framework for Rural Digital Banking | 2 | safe defaults for banking users (title only) | Partly: simulate first, no keys, hold-to-confirm. | SUPPORTING | P0 (already built) |
| 15 | SIH25029 | Authenticity Validator for Academia | 2 | check a record against a trusted source | None. A receipt cannot be re-opened later. | ADAPTED (verify a receipt by signature) | P1 |
| 16 | SIH25045 | Blockchain-Based Supply Chain Transparency for Agricultural Produce | 2 | provenance trail | None. | REFERENCE (feeds provenance card) | P1 |
| 17 | SIH25027 | Develop a blockchain-based system for botanical traceability of Ayurvedic herbs, including geo-tagging from the point of collection (farmers/wild collectors) to the final Ayurvedic formulation label. | 2 | traceability (title only) | None. | OUT | Reject |
| 18 | SIH26021 | Honey Chain: A block chain-based system for honey traceability and smart beekeeping management. | 2 | traceability (title only) | None. | OUT | Reject |
| 19 | SIH26232 | Low-Cost loT Block chain Nodes for Farm-to-Fork Traceability | 2 | tamper-evident logging hardware | None. | OUT | Reject |
| 20 | SIH25002 | Smart Tourist Safety Monitoring & Incident Response System using Al, Geo-Fencing, and Blockchain-based Digital ID | 2 | digital ID, geo-fencing | None. | OUT | Reject |
| 21 | SIH26237 | Cryptographic Attribution and Immutable Decryption Provenance for Multi-Recipient Encrypted Document Distribution | 2 | audit trail of who did what | None. | REFERENCE | P2 |
| 22 | SIH1709 | Comprehensive Automated Document Verification System for Official Documentation | 2 | document verification (title only) | None. | OUT | Reject |
| 23 | SIH26190 | Secure Digital Document Management System for Legal and Investigation Documents | 2 | evidence integrity (title only) | None. | OUT | Reject |
| 24 | SIH25058 | Detection and Prevention of Tampering in Weighing and Measuring instruments | 2 | tamper detection (title only) | None. | OUT | Reject |
| 25 | SIH26102 | Development of an AI-powered system to detect anomalies, fraud, and inefficiencies in MPLAD Scheme implementation regd. | 2 | anomaly detection on flows | Partial. Wash-trade guard on one pool. | SUPPORTING | P0 (already built) |
| 26 | SIH26188 | Al-Based Fake Identity & Document Screening System | 2 | document forgery detection | None. | OUT | Reject |
| 27 | SIH25070 | Secure Data Wiping for Trustworthy IT Asset Recycling | 2 | signed, third-party-checkable certificate | None. Receipt is on screen only. | ADAPTED (exportable receipt JSON) | P1 |
| 28 | SIH26229 | Kabadiwala Connect – Bringing the Informal Collector into the Formal Recycling Chain | 2 | recover value from junk with fair prices and a documented handover | Partly. Rent recovery is real (read from accounts). Exit value is an estimate. No exportable handover record. | DIRECT for the story; the record part is ADAPTED | P0 / P1 |
| 29 | SIH25200 | Blockchain-Based Skill Credentialing System | 2 | ledger-issued credentials (title only) | None. Badges are local by design. | OUT | Reject |
| 30 | SIH26141 | Quantum-Inspired Cyber Threat Detection for Digital Signature Security | 2 | signature security | None. | OUT | Reject |
| 31 | SIH1722 | Gamification of Anti-Doping Information | 3 | learning through play | Yes, with guardrails enforced by tests. | SUPPORTING (built) | P0 (already built) |
| 32 | SIH1660 | Interactive gamified approach to Ocean Literacy | 3 | gamified literacy | Yes (field guide). | SUPPORTING (built) | P0 (already built) |
| 33 | SIH25009 | Gamified Environmental Education Platform for Schools and Colleges | 3 | gamified education | Yes. | SUPPORTING (built) | P0 (already built) |
| 34 | SIH25075 | Gamified Platform to Promote Sustainable Farming Practices | 3 | rewarding good habits | Yes (XP for understanding, not volume). | SUPPORTING (built) | P0 (already built) |
| 35 | SIH26091 | AI-Driven Hyper-Local Business Advisory and Financial Structuring Assistant for Rural Micro-Entrepreneurs | 3 | plain-language money guidance | Partly (verdict reasons). | SUPPORTING | P1 |
| 36 | SIH26088 | Multilingual Cooperative Governance & Legal Assistance Chatbot | 3 | multilingual chatbot (title only) | None. | OUT (no chatbot) | Reject |
| 37 | SIH25059 | Enhancing Student Awareness on difference between Aadhaar linked and Direct Beneficiary Transfer(DBT) enabled Aadhaar seeded bank account. | 3 | newcomer money awareness (title only) | Partly. | SUPPORTING (Hinglish explanations) | P1 |
| 38 | SIH26238 | Unified Scholarship Mobile Application for Tribal Students | 3 | one view across disconnected sources | Yes. One scan across all token accounts. | SUPPORTING (built) | P0 (already built) |
| 39 | SIH26045 | IP-SAKTI Sahayak a multilingual, RAG-based (source-cited) AI assistant for Intellectual Property and regulatory guidance in Ayurveda, across national and international regimes. | 3 | answers that cite their source (title only) | Partly. Evidence drawer shows rule and pool; CoinGecko source is only in the footer. | SUPPORTING | P0 (provenance line per verdict) |
| 40 | SIH26231 | Digital Companion for Field Drug Testing | 3 | tamper-evident record | None. | REFERENCE | P2 |
| 41 | SIH1668 | Creating an application to identify the presence of government issued personally identifiable information (PII) embedded in documents and data, inadvertently or otherwise. | 3 | PII exposure check | None. | OUT | Reject |
| 42 | SIH25149 | Loan Utilization Tracking via Mobile | 3 | loan tracking (title only) | None. | OUT | Reject |
| 43 | SIH25150 | Beneficiary Credit Scoring with Income Verification Layer for Direct Digital Lending | 3 | credit scoring (title only) | None. We never score people. | OUT | Reject |


Tally: DIRECT 2, ADAPTED 6, SUPPORTING 10, REFERENCE 8, OUT 17. Priority counts: P0 11, P1 8, P2 7, Reject 17. Of the six ADAPTED rows, only SIH25038 is built.

**Honest framing for the README.** The statements most relevant to a wallet tool (SIH26182, SIH26183, SIH26146) are written for law enforcement. Say Safaigiri "borrows the explain-every-flag idea from SIH26146 and the measure-report-verify idea from SIH25038", not that it "solves" any statement. Do not suggest any affiliation.

---

## 3. Part 3. Rubric compliance

The criteria below are the five the organisers publish. I assign no weights.

### 3.1 Consumer usefulness (newcomer lens)

- **Today:** a clear verdict per token with a reason; a practice run; refusal instead of guessing; the "dust budget".
- **Weaknesses:** no first-time explainer of rent and token accounts; the "sell" promise is false (1.2); no Hinglish; no real wallet has been tried.
- **Mandatory:** fix the "Sell opens in Jupiter" claim; add the NFT guard (S1); a 3-line "what is a token account / what is rent" explainer before the first scan.
- **Optional:** Hinglish toggle for verdict reasons; provenance card.
- **Done when:** a person who has never used Solana can, unaided, tell what Close, Burn and Keep do from the page alone (test with two real people and write down what they said).

### 3.2 Meaningful CoinGecko API integration

- **Today:** four endpoints drive every decision: wallet balances, token pools, token price, pool trades. Without them nothing is decided. That is meaningful, but narrow.
- **Weaknesses:** no OHLCV, no token info (holders, security fields), no historical data. The probe shows `/tokens/{addr}/info` returns mint and freeze authority, but the code reads authorities from RPC instead. Per-verdict provenance is only in the footer.
- **Mandatory:** show, per verdict, which CoinGecko fields it came from and when ("pools endpoint, 42 s ago"); show age or "snapshot" on every number; a cache or rate limit so the key survives judging.
- **Optional (P1, probe first):** `/tokens/{addr}/info` as a cross-check of on-chain authorities; pool OHLCV on the Liquidity Lab chart as "has this price been stable". I will not claim any field exists until a live probe confirms it (holders were null for new tokens in the earlier probe).
- **Done when:** every number on screen can be traced to an endpoint name and a timestamp, and the demo shows one call going out.

### 3.3 End-to-end technical execution (runnable from the README)

- **Today:** typecheck, lint and 72 tests pass; the engine is documented; the validation protocol was written before the results.
- **Weaknesses:** demo mode cannot scan a wallet (1.4); no deploy yet; no mainnet proof; doc/code mismatches (1.2).
- **Mandatory:** one recorded wallet fixture plus `NEXT_PUBLIC_EXAMPLE_WALLET`; a live deployment; one real mainnet close and one burn with the signatures in the README; fix the false statements.
- **Done when:** a stranger with no keys can `git clone`, `npm i --legacy-peer-deps`, `npm run demo`, press "Try an example", and reach the practice run. Test this on a clean machine.

### 3.4 Meaningful Solana integration

- **Today:** real token-program instructions (`burnChecked`, `closeAccount`), both SPL Token and Token-2022, exact rent read from accounts, simulation, wallet-adapter signing, confirmed-chain receipts. No custom program, which is correct.
- **Weaknesses:** never run with a real wallet; S2 and S3; no priority fee.
- **Mandatory:** mainnet proof; S2 and S3 fixes.
- **Optional:** provenance card (first inbound transfer via RPC); receipt verification by signature.
- **Done when:** the README lists two real mainnet signatures that anyone can open in an explorer.

### 3.5 Design and three-minute demonstration

- **Today:** a distinct brand (Dusty, the jar, the receipt), motion tokens, reduced-motion support, mobile top bar fixed. Unverified now: the hero 3D, the later chapters on a phone.
- **Weaknesses:** no video yet; no real-phone test; no accessibility run.
- **Mandatory:** the video (storyboard in section 9); one pass with a screen reader or at least Lighthouse accessibility.
- **Done when:** the video is under 3:00, shows a real signed transaction, and states one thing the tool refused to guess.

---

## 4. Part 4. The unified product

One flow: **Discover → Understand → Evaluate → Decide → Simulate → Execute → Verify → Learn.**

| Stage | What the user sees | Exists? | SIH link | Rubric dimension |
|---|---|---|---|---|
| Discover | Paste address, scan, dust budget | Yes | 26238 | Usefulness |
| Understand | Plain verdicts, field-guide types, newcomer explainer | Partly; explainer missing | 25059, 26091 | Usefulness |
| Evaluate | Exit curve, haircut, refusals, evidence per token | Yes | 26146, 26102 | CoinGecko |
| Decide | Pick what to include; nothing pre-selected for burn | Yes | 25205 | Usefulness |
| Simulate | Practice run, real simulation | Yes | 26229 | Solana, demo |
| Execute | Hold-to-confirm, stale check, wallet signs | Yes (untested live) | 25205 | Solana |
| Verify | Receipt from confirmed data; **re-open by signature: not built** | Partly | 25038, 25029, 25070 | Execution |
| Learn | Field guide, badges, tidiness | Yes | 1722, 25009, 25075 | Design |

Feature decisions:

- **Asset Evidence Passport:** extend the existing "Why this verdict?" drawer into one card per token: rule, CoinGecko fields and age, on-chain authorities, pool list. P0 for the provenance line, P1 for the full card.
- **Token provenance:** first inbound transfer and sender via RPC. P1. Addresses SIH1675, SIH26183.
- **Address reputation:** only program labels (System, Token, Jupiter, Raydium). No exchange or VASP attribution: no free redistributable label set is known to me. P2.
- **Fraud and dust detection:** rule-based (many tiny unsolicited transfers, lookalike sender). P1, after provenance. Every flag shows its rule.
- **Liquidity intelligence, explainable recommendations, simulation, signed cleanup:** built; polish only.
- **Verifiable receipts:** add "download JSON" and a page that takes a signature and shows what the chain says. P1.
- **Consumer education and Hinglish:** a Hinglish switch for verdict reasons and warnings, keyed by rule id so the warning text stays exact. P1.

---

## 5. Part 5. CoinGecko API audit

| Question | Finding |
|---|---|
| Is the data essential? | Yes: price, pools, reserves, fees, volume and trades feed every verdict and the exit curve |
| Endpoints used | 4 (balances, token pools, simple token price, pool trades) |
| Endpoints not used | OHLCV, token info (holders and security fields), historical data, wallet PnL. Only info and PnL were seen working in the probe; I have not verified the others here |
| Provenance per result | Weak. Footer attribution and a snapshot/age line on the token page; none per verdict |
| Stale or missing data | Handled honestly: `keep`, "unpriced", refusal text, "snapshot from …". Failed calls are never cached |
| Retries | 4 attempts with back-off on 429, 5xx and timeouts |
| Attribution | "Market data provided by CoinGecko; on-chain pool data provided by GeckoTerminal" with links. I have not checked it against CoinGecko's published attribution wording; do that before submitting |
| Keys server-side | Verified. `NEXT_PUBLIC_*` holds only the public RPC URL and the example wallet |
| Fabricated values | None found |
| Quota risk | S4: up to about 240 calls per scan, no rate limit |

**Target API architecture** (no new services): browser → `/api/scan` and `/api/exit` (server; holds CoinGecko and RPC keys; short cache; per-IP limit) → CoinGecko and RPC; fixtures only when `DEMO_MODE=1` or no key; every response carries `source`, `capturedAt` and the endpoint names used.

---

## 6. Part 6. Solana security checklist

| Check | Status |
|---|---|
| Only `burnChecked` and `closeAccount` are ever built | Yes (`tx.ts`) |
| Close destination and authority are the owner | Yes |
| Burn uses `burnChecked` with decimals | Yes |
| Token-2022 handled with the right program id | Yes in code; untested on mainnet |
| Simulate before the wallet pop-up | Yes |
| Re-read accounts before signing | Yes |
| Signer must equal scanned wallet | Yes |
| No keys, seed or custody anywhere | Yes (nothing stored; keys never requested) |
| Confirmation waits on `lastValidBlockHeight` | Yes |
| Receipt uses confirmed data | Yes (balance delta includes other activity; the page says so) |
| NFT, LP and receipt-token protection | **No (S1)** |
| Rebuild the transaction at signing time | **No (S2)** |
| Wallets without `signAllTransactions` | **No fallback (S3)** |
| Priority fee or compute budget | Not set. Small transactions, so optional |
| Real-wallet compatibility | **Untested** |
| Mainnet proof | **None** |

---

## 7. Part 7. Consumer UX (as a first-time user)

- **Good:** plain verdict words, a reason for each, "We will not guess", a practice run, and a burn that needs a deliberate hold.
- **Gaps:** no explanation of rent or token accounts before the first scan; the technical drawer text (rule ids, method names) is for judges, not newcomers; errors say "Try again" but do not say what to do if the key or RPC is the cause; Hinglish is only the tagline.
- **Uncertainty:** the product does this unusually well (refusals, confidence dots, interval for concentrated pools).
- **Accessibility (not measured now):** 38 `aria-`/`role` uses in `src/app`; reduced motion is respected in CSS; a keyboard alternative exists for the burn hold. No audit has been run.
- **Gamification:** guardrails are enforced by tests (no XP for transactions or burning, no streaks, no leaderboard). Keep it that way.
- **Recommendation:** one short onboarding card, Hinglish for reasons and warnings, and a plain-words "what happens next" line above every signing button.

---

## 8. Part 8. Roadmap (every change classified)

### P0, submission-critical

| # | Change | Who | Notes |
|---|---|---|---|
| 1 | Record a wallet fixture and set the example wallet | Needs your public address and a live key before 31 Dec | Fixes the "cannot demo without a key" gap |
| 2 | One real mainnet close and one real burn, signatures into README | You sign; throwaway wallet | The single strongest proof of execution |
| 3 | NFT, LP and receipt-token guard in `verdict.ts` (S1) | Code | Plus a test |
| 4 | Fix the false "Sells open in Jupiter" claim: either add a plain link per sell row or reword | Code, 15 min | Link format must be checked before use |
| 5 | Rebuild transactions right before signing (S2); clear error when the wallet lacks `signAllTransactions`, fall back to `signTransaction` per tx (S3) | Code | Test with at least Phantom and one other wallet |
| 6 | Rate limit `/api/scan` and `/api/exit` (S4) and use a keyed RPC | Code and your RPC key | Needed before a public deploy |
| 7 | Per-verdict data provenance line (endpoint, age) | Code | Strengthens the CoinGecko criterion |
| 8 | Correct the docs (R2 claim, stale comments, the "Sell" promise) | Docs | My mistake in `DOCUMENTATION.md` |
| 9 | Deploy to Vercel with server-side env vars | You | Test from a phone |
| 10 | 3-minute video and submission form | You | Storyboard below |
| 11 | Rotate the CoinGecko key after judging | You | The key was pasted in chat |

### P1, meaningful differentiation (only if P0 is finished)

| # | Change | SIH link |
|---|---|---|
| 12 | Receipt JSON export plus "verify a receipt by signature" page | 25070, 25029, 25038 |
| 13 | Provenance card (first inbound transfer, sender, authorities) | 1675, 26183, 25045 |
| 14 | Dust and address-poisoning rules, each flag with its rule | 26183 |
| 15 | Hinglish toggle for reasons and warnings | 25059, 26091 |
| 16 | Newcomer explainer card | 25059 |
| 17 | Token-info cross-check and OHLCV stability line, only after a live probe confirms fields | none (CoinGecko criterion) |
| 18 | One accessibility pass | none |
| 19 | Real-phone test | none |

### P2, future

Quests, share card, optional sound, program-label lookup, session audit log, wallet neighbourhood graph, priority fees.

### Reject

DID and NFT ownership (26125), de-anonymisation (26151), a chatbot (26088), credit scoring (25150), any custody or server signing, a custom Solana program, executing swaps inside the app, cross-chain tracing, scoring or ranking people, public leaderboards, XP for burning or spending, and implementing any statement just to raise the SIH count.

**Suggested time order for today and tomorrow** (the deadline is about 29 hours away): P0 items 3, 4, 5, 8 (code, a few hours) while you do 1, 2, 9; then 6 and 7; the video last. Stop adding scope at your 18:00 freeze.

---

## 9. Deliverable drafts

### 9.1 README outline

1. One-line pitch and the tagline.
2. 20-second GIF of scan → practice run → receipt.
3. What it does and what it will not do ("We will not guess").
4. **Run it in 3 commands** (demo mode, no keys): clone, install, `npm run demo`, "Try an example".
5. Run it live: env table (CoinGecko key, RPC), deploy link.
6. How CoinGecko data drives each verdict (table: endpoint → field → decision).
7. How Solana is used (instructions, simulation, signing, receipts) with the two mainnet signatures.
8. Safety model and its known limits.
9. Accuracy: link to `VALIDATION.md`, with what it measures and does not.
10. Research notes: SIH and gamification links, no affiliation claim.
11. Licences and attributions.

### 9.2 Three-minute storyboard

| Time | Shot | Voice (plain) |
|---|---|---|
| 0:00 to 0:15 | A messy wallet, the dust budget counting up | "Your wallet holds money you cannot see." |
| 0:15 to 0:45 | Paste address, scan, verdict groups appear | "Safaigiri reads it. Close, sell, burn, or keep, each with a reason." |
| 0:45 to 1:25 | Open "Why this verdict?" and the CoinGecko pool data; show one refusal | "The numbers come from CoinGecko pools. Where it cannot be sure, it says so." |
| 1:25 to 2:00 | Practice run with simulation | "Nothing is signed. This is exactly what would happen." |
| 2:00 to 2:40 | Real wallet signs; hold to confirm; success moment; explorer link | "A real transaction. The receipt comes from the chain, not from us." |
| 2:40 to 3:00 | Verify page or JSON, tagline | "Check it yourself. Paste karo. Bhaav dekho. Safai karo." |

Only show what was actually run. Do not show any number you did not measure.

### 9.3 Release checklist

- [ ] P0 items 1 to 9 done; typecheck, lint, tests and `next build` green on a clean clone
- [ ] `npm run demo` works with no `.env` and scans the example wallet
- [ ] Live deploy opens on a phone; both server env vars set; key not in the browser bundle (search the build output)
- [ ] Two mainnet signatures in the README, each opened in an explorer
- [ ] Secret scan of the repo and history; CoinGecko key only in `.env` and Vercel
- [ ] README claims each checked against code (no "Sells open in Jupiter", no R2)
- [ ] Attribution wording checked against CoinGecko's guide
- [ ] Video under 3:00, public link tested logged out
- [ ] Earn form submitted before 15 Dec 23:59 UTC; confirmation saved
- [ ] CoinGecko key rotated after judging

---

## 10. Decisions I need from you

1. **Approve the P0 code changes (items 3, 4, 5, 6, 7, 8).** I will make them and run the checks.
2. **Send your throwaway wallet's public address** (never the seed phrase) for item 1.
3. **Confirm you will do the mainnet close and burn yourself** (item 2), or tell me you want a different plan.
4. **Tell me whether P1 items 12 and 15 are worth the risk** after the freeze.
