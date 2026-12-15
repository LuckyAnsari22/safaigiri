# 3-minute demo video: script

**Title card / description line:** *Safaigiri: a price tag is not a buyer. Exit-first wallet intelligence on Solana, powered by CoinGecko's Analyst onchain API.*

**Register:** a consultant's cold open. Claim, number, so-what. Short sentences. Never apologise, never hedge on what is built, never claim what is not (see `07-CLAIMS-LEDGER.md`). Pace: about 135 words per minute, which gives ~400 words for 2:55.

**Numbers in [brackets] are examples from 15 Dec. Read the live number off the screen when you record, and say that one.**

---

## 0:00–0:12 · The hook (visual payoff first)

**On screen:** Open `https://safaigiri.vercel.app` fresh (clear `sessionStorage` so the sniper-scope film plays). The scope hops across dots, red *[REJECTED]* labels, then locks: *TARGET LOCKED · JUP · $5,000 sale returns $4,963 · 0.7% lost · live*.

**Say:**
> "Every Solana wallet shows you a number next to your token. None of them shows whether anyone will pay it. That gap is a multi-million-dollar blind spot, and I'll expose it live."

*(Do not talk over the lock-on; start speaking as the first reticle appears, finish as it locks.)*

## 0:12–0:50 · The Gap: expose a lie (side-by-side)

**On screen:** Open `/token/A3H3i6NApqJhuW17dXV6jdfKcJPmrRdz9dyAufWBXqnD` (token *pat*). Left: the surface (price, listed pools). Right: the **X-ray shields** card, grade **D**. Drag the Exit Check slider from $100 to $300 to $2,000.

**Say:**
> "Here is a real token, pat. On the surface: a price, twenty pools, a thousand holders. CoinGecko's data is accurate. Our engine asks the next question: if I press Sell now, what do I get?
> Three hundred dollars returns about **$275**. The other eight percent does not exist. Push to two thousand and the engine says: **'We will not guess. There is no buyer.'**
> Why: only about **$6,700** of that token's pool depth is deep enough to sell into. The top ten holders own **sixty-four percent**. Creator powers are clean, so this is not a rug. It is a liquidity illusion. Paper value versus realizable cash."

*(Pause one beat on "does not exist". Point the cursor at the grade D tile.)*

## 0:50–1:35 · Chained Analyst endpoints (technical depth)

**On screen:** `/scout` → click **Scan pumping tokens**. The table fills: 24h %, market cap, pool reserve, "Sell $1,000 returns", Lost %. Linger on a row where *Lost* is high or *no buyer* appears.

**Say:**
> "That was one token. To find them at scale, we chain CoinGecko's Analyst API. **Step one, megafilter**: every Solana pool up more than twenty percent in a day, with real volume. **Step two**, per token: pools, price, creator authorities, top holders and the last three hundred trades. **Step three**, our model prices a one-thousand-dollar exit.
> Left columns are hype. Right columns are reality. [HAMX] is up [875] percent and there is **no buyer**. Normally this takes four indexers, one each for DEX pools, holder concentration, token security and trade flow. CoinGecko's unified API made it one pipeline, in seconds."

*(If the table shows no refused row, say the highest Lost % row instead. Never invent a row.)*

## 1:35–2:00 · Real tokenized stocks, zero mock-ups

**On screen:** Click **Scan tokenized stocks**. NVDAx, TSLAx, SPYx, QQQx rows appear. Then open NVDAx and slide to $50,000.

**Say:**
> "Same engine on Wall Street tokens. NVDAx, live: a **fifty-thousand-dollar** sale loses about **three percent**. Deep pools, so it passes. The point is the contrast. Same rules, same data, and the engine tells you which one you can leave and which one is a trap."

## 2:00–2:35 · Active protection (not read-only)

**On screen:** Home → paste `CVMoX6HjEE9UfGrLRC42KvJidz9nVnZFgHKpE6N6AFaS` → Scan. Verdicts appear (close / exit / keep). Click **Practice run**; show the simulated transactions and the SOL reclaimed.

**Say:**
> "Warnings are cheap. So we act on Solana. This real public wallet has twenty-one token accounts. Eighteen are empty. We build the close-account transactions and **simulate them against the live chain**. The user's own wallet signs; we never see a key.
> Guardrails are hard rules: no position above twenty-five dollars is touched, never SOL or USDC, and anything we cannot price is refused, not guessed. Click once, rent comes back."

## 2:35–3:00 · Next-week utility + attribution

**On screen:** Scroll to the footer: **Data by Coingecko API**. Then the repo page with README and `.env.example`.

**Say:**
> "Who uses this next week? Solana traders and treasuries sizing an exit before they buy, and AI trading agents that need a pre-trade safety check they can call as an API. Every swap on a long-tail token starts with the question we answer.
> Safaigiri: a price tag is not a buyer. Data by CoinGecko API. Code and README in the repo."

---

## Word budget

About 400 spoken words. If you run over, cut in this order: (1) the "Normally this takes four indexers" sentence, (2) the guardrails list in 2:00–2:35, (3) the TSLAx/SPYx mention. Never cut: the $275 / "no buyer" moment, the attribution, the next-week close.

## Attribution on screen

"Data by Coingecko API" is in the footer of every data page (home, `/token/*`, `/scout`, `/demo`). Pause one second on it at 2:35 so it is legible in the final cut.

## Delivery notes

- Open on the visual, not on your face. No intro, no "hi, my name is".
- Say the **dollar figure** and the **haircut** every time. Numbers are the credibility.
- Contrast pairs the judges will remember: **$300 → $275, $2,000 → no buyer** (pat), **sixty-four percent** (top ten holders), **NVDAx $50,000 → about 3% lost**.
- Keep the cursor still while you talk about a number; move only when you change screens.
- Record at 1920×1080, browser zoom 100%, system notifications off. Hide the Archive HUD dock (click the ▲) so nothing covers the table.
- Upload to YouTube (Unlisted is fine if the listing accepts "viewable by anyone with the link") or Loom/X. Test the link in a private window.
