# Three-Minute Demo Script

**Title:** *The Wallet Says $300. The Pool Says Otherwise.*

**Submission build:** https://safaigiri-39gdbm934-lucky-ansaris-projects.vercel.app

**Core reveal:** Same token, two intended sale sizes. The smaller size gets an estimate; the larger one gets a refusal. The model is useful because it knows when the data stops being enough.

**Style:** Start with the result, not a greeting. Cut on the change in sale size. Use restrained sound: one low click on the estimate, silence on the refusal. Keep labels and source status on screen. No fake numbers, cursor circling, or dramatic market claims.

**Timing:** Target 2:45. Hard stop at 3:00. Say "estimate," not "quote" or "fill." Read live values from the page during the take.

## Exact Shot List

### 0:00–0:20 | Cold open: break the price illusion
**Show:** `/demo`, case D already loaded. Crop tight to the position size, estimated return, and source label. Hold the chart value for one beat, then reveal the returned estimate. Add a simple edit caption: **SPOT VALUE ≠ EXIT VALUE**. Do not cover the page's live/recorded label.

**Say:**
> "The screen says three hundred dollars. But can the pool pay three hundred dollars back? Safaigiri checks the sale size against the market instead of trusting the wallet's spot-price math."

Read the exact estimate shown. If it says recorded snapshot, say so aloud.

### 0:20–0:48 | Same mint. Bigger order. No guess.
**Show:** Case E for the same mint. Cut directly from D to E. Put **SAME TOKEN / LARGER SALE** in a small edit caption. Hold on the refusal reason for two seconds; let the silence do the work.

**Say:**
> "Same token. A larger sale. Now the model refuses. It will not turn thin pool data into a confident-looking number. That is the point: a token can have a price and still have no reliable exit at your size."

### 0:48–1:15 | Let the viewer inspect the evidence
**Show:** Open the case token page. Move the Exit Check slider between two sizes. Pause on the pool depth and timestamp, then open **Why this verdict?** Show the CoinGecko attribution in frame.

**Say:**
> "CoinGecko provides the onchain pool and price data. Our model applies the size-impact calculation and the refusal rules. Here are the inputs, the timestamp, and the estimate. It is not a Jupiter quote and it cannot guarantee a fill."

### 1:15–1:38 | Zoom out to the market
**Show:** `/scout` → **Scan pumping tokens**. Let the table populate on camera. Pick one row that is readable at recording time; show its current pool reserve beside its estimated exit. Don't rely on a memorized ticker or percentage.

**Say:**
> "This isn't only one token. CoinGecko helps surface active Solana pools; Safaigiri puts a chosen sale size beside the pool evidence. The chart is the beginning of the question, not the answer."

If the API is down, use a clearly labelled snapshot or skip this shot. Never call a snapshot live.

### 1:38–2:08 | Solana, with the safety steps visible
**Show:** Use a wallet you own or have permission to inspect. Show the scan result and exact rent read from chain. Click **Practice run**; show the RPC simulation result and the transaction review. Stop before signing. Keep the address shortened or blurred in the edit. Never show a seed phrase, private key, or wallet approval popup.

**Say:**
> "The wallet scan reads token accounts and rent from Solana. For a live wallet, Safaigiri builds the cleanup transaction, simulates it, and checks the accounts again before asking for a signature. This is the practice checkpoint. Nothing is signed here."

**No-authorized-wallet fallback:** use **Play sample**. Keep **SIMULATED** and **Chain simulation: not run** visible. Say: "These holdings are made up. This is a local walkthrough; it does not call Solana RPC." Do not narrate it as chain execution.

### 2:08–2:34 | Prove the model, show the caveat
**Show:** Open `VALIDATION.md` to the size table, then the refusal-rate section. Use a gentle zoom; do not scroll too fast to read.

**Say:**
> "We compared a frozen-rules sample with Jupiter's indicative quotes: median absolute error was zero point one percentage points at one thousand dollars and half a point at ten thousand. We publish the misses and refusal rate too. These are snapshot estimates, not executed trades or a promise of future accuracy."

### 2:34–2:50 | Close with the user problem
**Show:** Return to the chosen preview with **Data by Coingecko API** visible. Finish on the repo name and `safaigiri-39gdbm934-lucky-ansaris-projects.vercel.app` for two seconds.

**Say:**
> "For a Solana trader, the question is simple: can this pool support my exit size? Safaigiri shows the evidence, estimates what it can, and refuses to bluff. A price tag is not a buyer."

### 2:50–3:00 | Buffer
Leave a clean final frame with the app URL and public repository. Do not add a new claim or rush extra narration into the last seconds.

## Prep and Capture

- Warm `/demo` cases D and E, `/scout`, and the token page before recording. Confirm whether each is live or a fixture.
- Record one clean take of the main sequence and one backup. Use screen capture at 1080p, readable zoom, notifications off, mic close, and captions for narration.
- Make the reveal legible on a phone-sized player: large estimate/refusal captions, no tiny API text, no rapid scrolling.
- Keep the source label and CoinGecko attribution visible whenever market data is shown.
- Record from the exact submission build above; don't switch to `safaigiri.vercel.app` mid-video.
- Use a wallet only with authorization. Mainnet is not required; do not sign a transaction solely for the video.
- Upload so judges can view without signing in, test the video link in a private window, and verify duration is under three minutes.

## Cut Order If It Runs Long

Trim the scout shot first, then shorten the validation shot to one sentence. Keep the same-token estimate/refusal reveal, CoinGecko attribution, and accurate Solana/sample disclosure.

## Claims to Avoid

Do not call an estimate a quote, fill, guaranteed exit, or profit. Do not claim mainnet proof, a paid agent API, automatic Jupiter routing, execution-quality analysis, or tokenized-stock premium tracking unless the implemented feature is actually demonstrated. See `07-CLAIMS-LEDGER.md`.
