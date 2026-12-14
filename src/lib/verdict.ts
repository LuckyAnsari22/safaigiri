import type { ExitEstimate } from "./engine/types";
import type { Decision, Holding, TokenView } from "./types";

// Tunable, documented thresholds. Every verdict is OUR own label, not a CoinGecko field.
export const T = {
  protectedMinUsd: 25, // positions worth this much or more are never touched
  minSellNetUsd: 0.25, // below this a swap is not worth its fees
  swapFeeUsd: 0.01, // rough network fee for one swap
  burnMaxUsd: 2, // we only ever burn things worth this much or less
  secondConfirmUsd: 0.1, // burning above this needs an extra confirmation
  maxSellHaircut: 0.4, // above this, selling gives most of the value away
};

export const CORE: Record<string, string> = {
  So11111111111111111111111111111111111111112: "wrapped SOL",
  EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v: "USDC",
  Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB: "USDT",
};

const usd = (n: number) => `$${n < 10 ? n.toFixed(2) : Math.round(n).toLocaleString("en-US")}`;

function d(verdict: Decision["verdict"], ruleId: string, reason: string, o: Partial<Decision> = {}): Decision {
  return { verdict, ruleId, reason, flags: [], estExitUsd: null, needsSecondConfirm: false, ...o };
}

/** Decides one holding. `estimate` is the exit engine's answer at this holding's size (null if not looked up). */
export function decide(h: Holding, token: TokenView | null, estimate: ExitEstimate | null): Decision {
  if (h.balance === 0) return d("close", "CLOSE_EMPTY", "Empty account: closing it returns its rent deposit to you.", { reasonHi: "Khali account: ise band karne par uska rent deposit aapko wapas mil jata hai." });
  if (CORE[h.address]) return d("keep", "KEEP_CORE", `${CORE[h.address]}: Safaigiri never touches core assets.`, { reasonHi: `${CORE[h.address]}: Safaigiri core assets ko kabhi haath nahi lagata.` });
  if (h.tokenType && h.tokenType !== "spl")
    return d("keep", "KEEP_TYPE", `Token type "${h.tokenType}" is not handled, so it is left alone.`, { flags: ["unsupported-type"], reasonHi: "Is token type ko Safaigiri handle nahi karta, isliye ise chhod diya gaya." });

  // A whole-unit token (0 decimals) is usually an NFT or a ticket. We cannot price those, so we never offer to burn them.
  if (h.decimals === 0)
    return d("keep", "KEEP_NFT_LIKE", "This looks like an NFT or a whole-unit token (it cannot be split). We cannot value it, so it is left alone.", { flags: ["nft-like"], reasonHi: "Ye NFT ya poore-unit wala token lagta hai. Iski keemat hum nahi nikal sakte, isliye ise chhod diya gaya." });

  const value = h.valueUsd ?? (token?.priceUsd != null ? token.priceUsd * h.balance : null);
  if (value !== null && value >= T.protectedMinUsd)
    return d("keep", "KEEP_VALUE_FLOOR", `Worth about ${usd(value)}: above your ${usd(T.protectedMinUsd)} safety line, so it is not touched.`, { reasonHi: `Keemat lagbhag ${usd(value)}: aapki ${usd(T.protectedMinUsd)} wali safety line se upar, isliye haath nahi lagaya.` });

  if (!estimate || !token) return d("review", "REVIEW_NO_DATA", "No market data was available, so it is left alone.", { flags: ["no-data"], reasonHi: "Market data nahi mila, isliye ise chhod diya gaya." });

  const flags: string[] = [];
  if (token.freezeAuthority === "yes") flags.push("freeze-authority");
  if (estimate.refusal === "TOKEN_EXTENSION")
    return d("review", "REVIEW_EXTENSION", "This token has fee, hook or transfer rules that make selling or burning risky, so it is left alone.", { flags: [...flags, "token-2022-extension"], reasonHi: "Is token me fee, hook ya transfer rules hain jisse bechna ya burn karna risky hai, isliye ise chhod diya gaya." });

  // Nowhere to sell and no price: dead clutter. Needs an extra confirmation because we cannot see its value.
  if (value === null && (estimate.refusal === "NO_POOL" || estimate.refusal === "NO_RESERVE"))
    return d("burn", "BURN_UNPRICED_NO_POOL", "No price and no pool trades it: there is no way to sell it. Burning clears the clutter.", { flags, needsSecondConfirm: true, reasonHi: "Na koi keemat, na koi pool: ise bechne ka koi tareeka nahi. Burn karne se kachra saaf ho jata hai." });

  if (estimate.refusal || estimate.exitValueUsd === null || estimate.haircut === null)
    return d("review", "REVIEW_CANNOT_ESTIMATE", `We will not guess. ${estimate.refusalText ?? "Not enough data to estimate what it would sell for."}`, { flags, reasonHi: "Hum andaza nahi lagayenge: is token ki bikri keemat ka bharosemand anumaan nahi ban paya." });

  const exit = estimate.exitValueUsd;
  const net = exit - T.swapFeeUsd;
  const base = { flags, estExitUsd: exit };

  if (net < T.minSellNetUsd)
    return d("burn", "BURN_NOT_WORTH_SWAP", `Selling would return about ${usd(exit)}, less than the fee is worth. Burning it and closing the account is the better use.`,
      { ...base, needsSecondConfirm: (value ?? 0) > T.secondConfirmUsd, reasonHi: `Bechne par lagbhag ${usd(exit)} milta, jo fee se bhi kam hai. Burn karke account band karna behtar hai.` });

  if (token.freezeAuthority === "yes")
    return d("review", "REVIEW_FREEZE", `You could get about ${usd(exit)}, but the issuer can freeze this token, so selling is not guaranteed. Left alone.`, { ...base, reasonHi: `Aapko lagbhag ${usd(exit)} mil sakta hai, par issuer is token ko freeze kar sakta hai, isliye bikri pakki nahi. Chhod diya gaya.` });

  if (estimate.haircut > T.maxSellHaircut) {
    if ((value ?? 0) <= T.burnMaxUsd)
      return d("burn", "BURN_HARD_TO_SELL", `Selling would lose ${Math.round(estimate.haircut * 100)}% to the market. At this size, burning is the cleaner choice.`, { ...base, needsSecondConfirm: true, reasonHi: `Bechne par market ko ${Math.round(estimate.haircut * 100)}% chala jata. Is size par burn karna saaf rasta hai.` });
    return d("review", "REVIEW_HARD_TO_SELL", `Selling would lose ${Math.round(estimate.haircut * 100)}%: too much to give away, and worth too much to burn.`, { ...base, reasonHi: `Bechne par ${Math.round(estimate.haircut * 100)}% ka nuksan: dene ke liye bahut zyada, aur burn karne ke liye keemti.` });
  }

  return d("exit", "EXIT_OK", `You would get about ${usd(exit)} (${(estimate.haircut * 100).toFixed(1)}% lost to the market).`, { ...base, reasonHi: `Aapko lagbhag ${usd(exit)} milega (${(estimate.haircut * 100).toFixed(1)}% market me jata hai).` });
}
