# Safaigiri: the story, the scenes, the script, and the case for winning

Written Mon 14 Dec 2026, 16:10 IST. Deadline Wed 16 Dec 05:29 IST (about 37 hours). Every status below describes the repository as it is today. Anything marked **[to build]** is not built. Anything marked **[to verify]** is a claim I have not checked and you must check before saying it out loud.

---

## 1. The one-paragraph story

A wallet shows you a number next to every token. That number is a price multiplied by a balance. It is not money you can get. Whether you can get it depends on how much liquidity sits behind the token, how big your position is, whether the token is even what it claims to be, and whether the data is fresh. Nobody tells you this. So people end up with a wallet full of things they cannot value, cannot sell, do not remember acquiring, and are afraid to touch, because one wrong signature can be permanent.

Safaigiri is the instrument that tells you the truth about each of those things, one asset at a time, with the evidence shown, and says **"We won't guess"** when the evidence is not good enough. When there is something safe to do (reclaim the SOL locked in an empty token account, burn a worthless token you chose to burn), it lets your own wallet do it, shows you exactly what will change first, and hands you a receipt you can check against the chain yourself.

> Every asset deserves a decision. Every decision deserves evidence. Every action deserves verification.

## 2. The 15-second version (what a judge must get from the first screen)

- **Headline:** *Your wallet is a record of what you hold. Let's find out what it's actually worth.*
- **Under it, one visual:** a single token shown three ways side by side: *displayed value*, *what the market says*, *what you could actually get at your size*, with the numbers different from each other. This must be real data from a recorded CoinGecko snapshot, labelled as a snapshot.
- **One button:** *Audit my wallet.* Reading is free, read-only, no signature.

If the judge sees those three numbers disagree in the first 15 seconds, the whole thesis lands without a word of narration.

## 3. Who it is for

**Persona (a composite, not a real person):** a first- or second-year Solana user. Holds SOL, USDC and a handful of tokens from swaps, airdrops and experiments. Opens the wallet, sees a total, and has two questions they cannot answer: *"Is this number real?"* and *"What are these tokens I don't recognise, and is it safe to touch them?"* They are not a trader. They do not know what a token account is. They do not want to learn what rent is; they want to stop feeling uneasy about their wallet.

This is exactly the "newcomer can use it without help" lens the Consumer track describes **[to verify on the listing]**.

## 4. The insight, stated precisely

Four different numbers get confused with one another. The product's job is to separate them and show each with its source:

| Number | Meaning | Where it comes from | Status |
|---|---|---|---|
| Displayed balance | How many tokens the account holds | Chain (RPC) | Working |
| Market price | The last reference price per token | CoinGecko onchain price | Working |
| Available liquidity | How much real depth sits behind the price | CoinGecko pool reserves, volume, age | Working |
| Estimated exit value at your size | What selling your amount would plausibly return, as a range where the pool type makes a point estimate dishonest | Safaigiri model on the above | Working, validated against Jupiter (VALIDATION.md) |

Plus two things most tools skip: **uncertainty** (a range, a confidence note, or a refusal) and **time** (every figure carries its capture time).

No invented statistics anywhere. The only numbers shown are the user's own, or measured, or labelled as snapshot or estimate.

## 5. What is genuinely unique (and what is not)

**Not unique, do not claim:** reading balances, showing prices, flagging obvious spam, closing empty token accounts, burning tokens. Other wallets and tools already do parts of this. **[to verify what Phantom, Solflare, and common cleanup tools do today before the video; do not say "no one else does X" unless checked.]**

**Unique as a combination, and you can show it:**

1. **Liquidity-aware exit value with a published accuracy report.** `VALIDATION.md` compares the estimate to live Jupiter quotes on a holdout set and openly lists where it is wrong. Few tools publish their error. This is the strongest proof of seriousness.
2. **A product principle of refusal.** When data is thin, stale, conflicting or the pool type is unknown, the app refuses and says why ("We won't guess"). Trust comes from the refusals as much as the answers.
3. **Evidence attached to every verdict**, with source and capture time, so the user can disagree with the app intelligently.
4. **Safety by construction on destructive actions:** simulate before signing, re-read the accounts right before signing, signer must equal the inspected wallet, NFT-like tokens (0 decimals) never suggested for burning, hold-to-confirm, only two instruction types built (`burnChecked`, `closeAccount`), no server-side keys.
5. **Receipts that reconcile with the chain**, checkable by signature on a separate page.

The pitch is the combination, not any single feature.

## 6. The seven-stage narrative and what is behind each stage today

| Stage | What the user feels | Screen | What exists | Gap |
|---|---|---|---|---|
| 1. The illusion | "My wallet says I have X." | Landing + three-number visual | Exit engine and recorded token fixtures work | **[to build]** the three-number hero visual and landing page; no wallet fixture yet |
| 2. The information gap | "Every token is different and I cannot tell why." | Audit loading and overview | Scan reads all token accounts and rent; per-token fields | **[to build]** the "inspection" loading sequence that shows real steps, and the overview counts |
| 3. The investigation | "It is actually looking." | Asset investigation view | Exit Check, pools, evidence drawer, provenance trace ("Where did this come from?"), freeze-authority note | Holder concentration, OHLCV and token-info security fields are **not used yet** |
| 4. The decision | "Each one has a clear outcome and a reason." | Decision board | Verdicts: sell, close, burn, keep, plus refusal state | **[to build]** a fifth explicit **REVIEW** state (today it is the refusal/unknown card); rename *sell* to **EXIT** in the UI |
| 5. The execution | "I can see exactly what will happen first." | Practice run and signing | Simulation, re-read, signer check, hold-to-confirm, practice run that never signs | Never run on a real wallet or mainnet. **EXIT does not execute in-app** (it opens a prefilled Jupiter link) and should stay that way |
| 6. The receipt | "I can prove what happened." | Receipt, `/verify` | Receipt with measured SOL vs expected, JSON download, signature check page | Never run on a real signature |
| 7. The outcome | "My wallet makes sense now." | Closing state | Recovery jar, summary | **[to build]** a final "before and after understanding" state (counts of decided vs review items), without any wealth claims |

Emotional arc: **confusion → understanding → decision → control → accountability.**

## 7. The five decision states (vocabulary, with non-colour signifiers)

Each state needs a shape or glyph as well as a colour, so it reads without colour.

| State | Meaning | Glyph idea | Today |
|---|---|---|---|
| KEEP | Hold it. Valuable, protected, or unknown-but-not-harmful | filled square | built (`keep`) |
| EXIT | A real exit exists at your size; sell via your own wallet or exchange | arrow leaving a box | built as `sell`; rename in UI |
| CLOSE | Empty account; reclaim the rent deposit | open drawer | built |
| BURN | No exit worth taking; irreversible; extra confirmation | crossed circle | built |
| REVIEW | Not enough or conflicting evidence; recommend no irreversible action | question mark in a dashed box | **[to build]** as an explicit verdict code |

The line to say out loud: *"REVIEW can be the safest answer."*

## 8. How CoinGecko drives decisions (not decoration)

Each data source answers one user question. Used today vs not used:

| User question | CoinGecko data | Used today? |
|---|---|---|
| What do I hold, priced? | onchain wallet balances | **Yes** |
| Can I realistically exit? | pools: reserves, fee, DEX, 24h volume, age | **Yes** (core of the engine) |
| What is the reference price? | onchain token price | **Yes** |
| Is the market activity real? | recent pool trades (wash-trade check: one sender over 50%) | **Yes**, narrow |
| Does the token have risky properties? | token info (mint/freeze authority) | Partly: authority comes from chain; CoinGecko token-info **not used** |
| Is this asset's recent behaviour unusual? | OHLCV | **No [to build if a live probe shows usable data]** |
| Is ownership concentrated? | holders | **No**; holders were null for new tokens when probed |

Required on every screen with CoinGecko data: the text **"Powered by Coingecko API"** (already present through a shared component). Do not show a "confidence %" or "risk score" unless its formula is written down; today the app shows a three-step confidence bar with a stated reason and a range, which is honest.

**P0 improvement, cheap and real:** add one more CoinGecko-driven signal that changes a verdict, for example an OHLCV volatility or gap check that can push a token to REVIEW. Do a live probe first (limit: 30 minutes). If the data is not usable, skip and do not claim it.

## 9. The seven scenes (for the animations and the video)

Use real UI for every scene that shows data. Generated video is for mood scenes only (1 and 7).

**Scene 1: The accumulation (0:00).** Tokens drift into a wallet over time: swaps, airdrops, experiments, forgotten positions. Calm and slightly overwhelming. The wallet fills. A single caption: *"More assets. Not more understanding."* **Asset:** generated loop. No numbers, no real logos.

**Scene 2: The illusion (data scene).** One real token (from a recorded snapshot) shown with its displayed value. The value splits into three bars: *market price*, *available liquidity*, *estimated exit at your size*. The third bar is visibly shorter. **Built in code with real data; no generated video** (a baked video would be fake data).

**Scene 3: The investigation (data scene).** A token moves through five labelled checks, each revealing one real fact: identity, market, liquidity, provenance, uncertainty. The unknown ones stay empty and say so. **Built in code.**

**Scene 4: The decision.** Tokens settle into five bays: KEEP, EXIT, CLOSE, BURN, REVIEW, each with a different glyph. One REVIEW token is shown with its reason. **Built in code; icon set from the asset brief.**

**Scene 5: The transaction.** A preview slides in: what will change, which accounts, SOL fee, rent recovered. A "simulation passed" line. Then the wallet's own approval window and a hold-to-confirm for burns. The emphasis is that the user's hand is on it. **Real UI; the wallet popup is real on your phone or desktop.**

**Scene 6: The receipt.** The receipt prints, line by line, from the real transaction: signature, accounts, SOL recovered measured against expected, time, and the state "confirmed on chain" only after reconciliation. **Real data.**

**Scene 7: The final state (0:55 of the animation, end of video).** The wallet is the same wallet, but each item now has a decision and a reason. Counters: *decided, to review, rent reclaimed*. No wealth framing. **Generated closing shot of Dusty and the jar, plus real UI.**

## 10. The three-minute video, line by line

Shoot the real product. Only claim what runs. `[you]` = needs you to do something on a real wallet first.

| Time | On screen | Narration (draft) | Must be real |
|---|---|---|---|
| 0:00 to 0:20 | Scene 1 loop, then a plain wallet UI with a total | "This is a Solana wallet. It shows balances and a total. But a balance is not the same as money you can get." | the wallet view `[you]` |
| 0:20 to 0:45 | Paste the example wallet, "Audit my wallet", the real inspection steps | "Safaigiri reads the wallet. No signature, no custody. It finds every token account and prices each token with CoinGecko's onchain data." | wallet fixture `[you: public address]` |
| 0:45 to 1:20 | Scene 2 on a real token, then the Exit Check slider at $100 vs $10,000, the curve | "Price says $100. Liquidity says something else. At this size you would get about this. Slide to a bigger position and watch the pool run out. It shows a range when the pool type makes a point estimate dishonest." | recorded or live CoinGecko data |
| 1:20 to 1:45 | A KEEP or EXIT card with "Why this verdict?", then a REVIEW card: "We won't guess" | "Every verdict shows its evidence. And when the evidence is thin, it refuses. That's REVIEW: no irreversible action recommended." | real evidence drawer |
| 1:45 to 2:20 | Practice run, then close empty accounts: preview, simulation, wallet approval | "Before anything is signed, it builds the exact transaction, simulates it, and re-checks the accounts. Your wallet signs. Burns require a deliberate hold." | real mainnet close `[you]` |
| 2:20 to 2:45 | Receipt, then the verification page with the signature, then the explorer | "Done is not 'submitted'. The receipt compares what we expected with what the chain says, and anyone can check the signature." | real signature `[you]` |
| 2:45 to 3:00 | Scene 7, repo and live link | "Your wallet knows what you hold. Safaigiri helps you understand what you can do about it. Data by CoinGecko API." | live URL `[you]` |

If the mainnet close is not done by recording time, **cut 1:45 to 2:45 down to a clearly labelled devnet or practice-run demonstration**, and say so on screen. Never imply mainnet.

## 11. Mapping to the judging criteria (verify the exact wording on the Earn listing)

| Criterion | Our evidence | How a judge checks | Biggest gap |
|---|---|---|---|
| Usefulness for a newcomer | Plain-language verdicts, Rent 101, Hinglish toggle, REVIEW | Try it in 30 seconds | No wallet fixture, no real-phone test |
| CoinGecko drives the product | Balances, pools, volume, price, trades decide every verdict | README table; remove the key and verdicts disappear | OHLCV, token info, holders unused |
| End-to-end, runnable from the README | Clean clone runs in demo mode with no keys | Follow README; CI-like checks | Wallet scan in demo mode needs the fixture; live deploy needed |
| Meaningful Solana | Reads token accounts and rent, builds `burnChecked`/`closeAccount`, simulates, wallet signs, signature verify | Run a practice run; open the receipt signature | **No mainnet or devnet transaction ever executed** |
| Design and 3-minute demo | One thesis, one flow, real data | Watch the video | Video and animation assets not made |

## 12. What will win, and what will lose

**Wins:**
1. A judge understands the problem in 15 seconds through the three-number visual.
2. The accuracy report and the refusals make the product feel trustworthy, not like a toy.
3. One real signed transaction and a receipt that reconciles with the chain.
4. A clean, runnable README and a live URL that works on a phone.
5. One extra CoinGecko-driven signal that changes a verdict.

**Loses (ranked by damage):**
1. **No real transaction.** Everything about "assurance" and "receipt" is unproven until you sign one.
2. **No wallet fixture / no deploy.** A judge who cannot scan a wallet cannot see the product.
3. Telling the story with a feature tour, 43 mappings, or claims the app does not back.
4. Videos that show fake numbers or garbled text.
5. A leaked key. The CoinGecko key was pasted in chat once; rotate it after judging and keep it only in `.env` and the Vercel environment.

## 13. Challenges to the mission brief (what I recommend not building)

| Proposed | Verdict | Why |
|---|---|---|
| In-app swap execution | **Do not build** | Needs routing, slippage handling, much more risk surface. EXIT stays a link out. It keeps the product non-custodial and honest. |
| Price history charts everywhere | **Only if tied to a verdict** | A decorative chart is a negative. OHLCV is worth it only if it can move a token to REVIEW. |
| Holder concentration | **Skip unless the probe shows usable data** | Holders were null for new tokens. |
| "AI recommendation" | **Do not claim AI** | The engine is rules and a pool formula, which is a strength when explained. |
| NFT/DID/blockchain-anchored seal | **Do not build** | A wallet signature or a local hash is not a blockchain record. Say so. |
| The Chowk desks (scam, privacy, seal, label) in the main flow | **Keep as an appendix tab** | They dilute the thesis. They stay, one click away. |
| Leaderboards, XP for spending, streaks | **Never** | Existing ethical rules. |
| Heavy 3D | **Keep the jar only** | Lazy-loaded already; do not add more. |

## 14. Plan for the remaining ~37 hours

Scope freeze: **Mon 14 Dec, 22:00 IST** for new features. After that, only fixes, the video, and submission.

| Order | Work | Who | Est. | Why it matters |
|---|---|---|---|---|
| 1 | Record the wallet fixture and set `NEXT_PUBLIC_EXAMPLE_WALLET` | me, after you send the **public** address | 30 min | Without it nothing demos |
| 2 | Deploy to Vercel with a keyed RPC as `SOLANA_RPC` | you create the Vercel link and RPC key; I configure | 1 h | Live URL is a requirement |
| 3 | Real mainnet close of empty accounts, plus one small burn if you choose, signed by you | **you** | 30 min | Proves the Solana claim |
| 4 | Rename sell to EXIT; add explicit REVIEW state with reason | me | 2 h | Matches the story and the five states |
| 5 | Landing page: hero three-number visual, the five states, how it works | me, using the assets you give | 4 h | The 15-second test |
| 6 | Audit loading sequence tied to real fetch steps; overview counts with fact/market/estimate separation | me | 3 h | The investigation feel without faking progress |
| 7 | One extra CoinGecko signal (live probe first) | me | 2 h | CoinGecko depth |
| 8 | Receipt polish and share/copy | me | 1.5 h | Accountability moment |
| 9 | Mobile pass on a real phone, accessibility pass | you test, I fix | 2 h | Newcomer lens |
| 10 | Screenshots, README final, `.env.example`, final audit with the `final-submission-auditor` skill | me | 2 h | Submission requirements |
| 11 | Record the video, write the Earn form, submit by Tue 15 Dec 20:00 IST | **you** | 3 h | Buffer before the deadline |

Cut order if time runs short: 7, then 6's polish, then 5's extras. **Never cut 1, 2, 3 or 11.**

## 15. Fallbacks

- **No mainnet by recording time:** show the practice run and a devnet transaction, clearly labelled.
- **CoinGecko quota or key issue:** recorded snapshots (`npm run demo`), labelled "recorded snapshot" in the UI. The key expires 31 Dec 2026.
- **Public RPC blocks the browser:** the `/api/rpc` relay and a keyed `SOLANA_RPC`.
- **Phone wallet problems:** a desktop recording is enough; do not claim mobile wallet support you did not test.

## 16. Your checklist (only you can do these)

1. Send the **public** address of a throwaway wallet. Never a seed phrase or key.
2. Create a Helius or Alchemy API key; connect Vercel.
3. Sign a real close (and optional burn) on mainnet with a small throwaway wallet.
4. Read the Earn listing and confirm the exact criteria and the Seeker-track rule.
5. Provide the assets in `ASSET_BRIEF.md`.
6. Record the video; submit; rotate the CoinGecko key afterwards.
