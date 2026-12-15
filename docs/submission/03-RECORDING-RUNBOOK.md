# Recording runbook

Do this in order. Total prep: 20 minutes. Recording: 2–3 takes.

## A. Pre-flight (5 min)

1. Open https://safaigiri-39gdbm934-lucky-ansaris-projects.vercel.app in a **fresh Chrome profile or incognito** window at 1920×1080, zoom 100%.
2. Confirm data is live, not recorded: open `/api/exit/JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN?size=5000` and check `"source":"live"`. If it says `"fixture"`, CoinGecko is rate-limiting or down: wait a minute and retry. Do not record on fixtures.
3. Open each URL once to warm the server cache (first load is the slowest):
   - `/scout` (click both scans once, then reload)
   - `/token/A3H3i6NApqJhuW17dXV6jdfKcJPmrRdz9dyAufWBXqnD`
   - `/token/Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh`
   - Home with the wallet `CVMoX6HjEE9UfGrLRC42KvJidz9nVnZFgHKpE6N6AFaS`
4. Close other tabs, silence notifications, switch to **Game** mode (top bar), sound off.
5. Before shot 1 only: DevTools → Application → Session Storage → delete `safaigiri.booted`, then reload, so the scope film plays.

## B. Shot list (matches the script timestamps)

| # | URL / action | What must be visible | Fallback if it misbehaves |
|---|---|---|---|
| 1 | `/` after clearing `booted` | Scope locks on JUP, "live" tag | Hit **Skip**, say the line over the front page; re-take |
| 2 | `/token/A3H3…` | Surface values + X-ray grade, then slider $300 → $2,000 | If live data drifted (pat now refused at $300), use the `/demo` case E; say the new numbers you see |
| 3 | `/scout` → **Scan pumping tokens** | Table with 24h %, mcap, reserve, Lost % | If 429 (rate limit), wait 60 s. If a stale row, re-scan |
| 4 | `/scout` → **Scan tokenized stocks** → open NVDAx → $50,000 | NVDAx loses ~3% | Use TSLAx or SPYx rows |
| 5 | Home → scan a wallet you are authorized to inspect → **Practice run** | Verdict chips and RPC simulation results; nothing signed | Use **Play sample wallet** (`/?sample=1`) only as an explicitly simulated local walkthrough; say that no chain simulation ran |
| 6 | Footer (Data by Coingecko API) → GitHub repo → README top | Attribution visible ≥ 1 s | n/a |

## C. Recording

- Tool: OBS (Window Capture, 1920×1080, 30 fps) or Loom desktop. Mic: a headset, not the laptop mic.
- Read the script once at full speed with a timer. If you finish over 2:55, cut per the "Word budget" list.
- Record the voice **live over the screen** (do not dub): the judges trust live latency. Let the table fill on camera.
- After the take, scrub for: (a) any API key or URL with `?api-key=` on screen, (b) your seed phrase or wallet extension popups, (c) personal tabs.

## D. Optional proof shot: mainnet transaction (only if you have 10 minutes)

Not required, and the video never claims it. If you want it:

1. Create a **throwaway** wallet in Phantom. Fund it with ~0.01 SOL. Never use your main wallet.
2. Receive a dust token or two (or use an old wallet with empty token accounts).
3. In the app (cluster is mainnet-beta), connect, scan, **Practice run**, then sign the **close** transaction. Copy the explorer link.
4. Paste the link and the receipt lamports into README → "Mainnet proof".

Do **not** burn anything you care about. Never paste a seed phrase or private key anywhere; no tool in this repo asks for one.

## E. Upload and submit

1. Upload; set visibility so anyone with the link can watch; open the link in a private window.
2. Paste the link into README (links table) and into the Earn form.
3. Submit on Earn **before 23:59 UTC** (aim for 20:00 UTC to leave buffer). See `01-EARN-FORM-ANSWERS.md`.

## F. Script v2 additions to the shot list
- Shot 2 now also includes scrolling to the **Liquidity Lab** on the same token page (gravity well + heartbeat react to the slider).
- Shot 5 ends with one second of **Spot the trap** (home page, below "How it works").
- New shot 5b (15 s): open `VALIDATION.md` on GitHub, scroll to the "By trade size" table.
