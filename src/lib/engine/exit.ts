import {
  DEFAULT_OPTIONS, type CurvePoint, type EngineOptions, type ExitCurve, type ExitEstimate,
  type ExitInput, type RefusalReason,
} from "./types";

const REFUSAL_TEXT: Record<RefusalReason, string> = {
  NO_POOL: "No trading pool was found for this token, so we will not guess.",
  NO_RESERVE: "The pools for this token hold no measurable liquidity, so we will not guess.",
  POSITION_TOO_LARGE: "This size is too large for the pool: any estimate would be a guess.",
  POOL_TOO_NEW: "The pool is less than an hour old; its numbers are not stable enough to trust.",
  TOO_FEW_TRADES: "Too few recent trades to judge how this pool behaves.",
  TOKEN_EXTENSION: "This token has fee, hook or transfer restrictions that break the math, so we will not estimate it.",
  FREEZE_AUTHORITY: "The issuer can freeze this token, so selling is not guaranteed.",
  PRICE_DISAGREEMENT: "Pools disagree about this token's price, so a single estimate would be misleading.",
  ANOMALOUS_VOLUME: "Most of the recent trading looks artificial, so the pool's depth cannot be trusted.",
  UNKNOWN_DEX_LARGE_SIZE: "We do not know how this pool type prices large trades, so we will not guess at this size.",
  DATA_UNAVAILABLE: "Price data for this token is missing, so we will not guess.",
};

function refuse(size: number, reason: RefusalReason, extra: Partial<ExitEstimate> = {}): ExitEstimate {
  return {
    sizeUsd: size, method: "R4_refuse", confidence: "low", exitValueUsd: null, exitLowUsd: null, exitHighUsd: null,
    haircut: null, refusal: reason, refusalText: REFUSAL_TEXT[reason], modelPriceUsd: null, spotGapPct: null,
    poolsUsed: [], assumptions: [], ...extra,
  };
}

export function estimateExit(input: ExitInput, o: EngineOptions = DEFAULT_OPTIONS): ExitEstimate {
  const { token, pools, sizeUsd: size } = input;
  const now = input.now ?? Date.now();

  // 1. Refusals that need no pool math
  if (!(size >= 0.01)) return refuse(size, "DATA_UNAVAILABLE");
  if (token.program === "token-2022" &&
      token.extensions.some((e) => ["TransferFeeConfig", "TransferHook", "NonTransferable", "PausableConfig"].includes(e)))
    return refuse(size, "TOKEN_EXTENSION");
  // A freeze authority does not change AMM depth, so it is a warning, not a refusal (changed after the first
  // validation run: 72 of 132 refusals were this rule on large, healthy tokens; see VALIDATION_PROTOCOL.md amendment).
  const freezeWarning = token.freezeAuthority === "yes";
  if (token.priceUsd === null || !(token.priceUsd > 0)) return refuse(size, "DATA_UNAVAILABLE");

  // 2. Pools
  if (pools.length === 0) return refuse(size, "NO_POOL");
  const exitPools = pools.filter((p) => p.isExitGrade && (p.reserveUsd ?? 0) > 0 && (p.priceUsd ?? 0) > 0);
  if (exitPools.length === 0) return refuse(size, "NO_RESERVE");
  const assumptions: string[] = [];
  if (freezeWarning) assumptions.push("the issuer can freeze token accounts: the pool may price this fairly, but your own balance could be frozen");
  if (exitPools.length < pools.filter((p) => p.isExitGrade).length) assumptions.push("pools with no reserve were ignored");

  // 3. Consistency
  const total = exitPools.reduce((s, p) => s + p.reserveUsd!, 0);
  // Every pool holding at least 10% of the reserves must agree on the price (tiny pools cannot move the merge).
  const material = exitPools.filter((p) => p.reserveUsd! / total >= 0.1);
  const dp = material.map((p) => p.priceUsd!);
  if (Math.max(...dp) / Math.min(...dp) - 1 > o.maxPoolPriceSpread) return refuse(size, "PRICE_DISAGREEMENT");

  const aged = exitPools.filter((p) => p.createdAt);
  if (aged.length) {
    const w = aged.reduce((s, p) => s + p.reserveUsd!, 0);
    const ageH = aged.reduce((s, p) => s + ((now - Date.parse(p.createdAt!)) / 36e5) * (p.reserveUsd! / w), 0);
    if (ageH < o.minPoolAgeHours) return refuse(size, "POOL_TOO_NEW");
  }
  const vol = exitPools.reduce((s, p) => s + (p.volume24hUsd ?? 0), 0);
  if (vol > 0) {
    const anom = exitPools.reduce((s, p) => s + (p.anomalousShare ?? 0) * (p.volume24hUsd ?? 0), 0) / vol;
    if (anom > o.maxAnomalousShare) return refuse(size, "ANOMALOUS_VOLUME");
  }

  // 4. Merge into one virtual constant-product pool (each pool: half the reserves on each side)
  const Y = exitPools.reduce((s, p) => s + p.reserveUsd! / 2, 0);
  const X = exitPools.reduce((s, p) => s + p.reserveUsd! / 2 / p.priceUsd!, 0);
  const modelPrice = Y / X;
  const feeBps = exitPools.reduce((s, p) => s + (p.feeBps ?? o.defaultFeeBps) * (p.reserveUsd! / total), 0);
  if (exitPools.some((p) => p.feeBps === null)) assumptions.push(`fee ${o.defaultFeeBps} bps assumed where unknown`);
  const fee = feeBps / 10000;

  const spotGap = Math.abs(modelPrice - token.priceUsd) / token.priceUsd;
  if (spotGap > o.maxSpotGap) return refuse(size, "PRICE_DISAGREEMENT", { modelPriceUsd: modelPrice, spotGapPct: spotGap });

  if (size > o.maxPositionShareOfSide * Y) return refuse(size, "POSITION_TOO_LARGE", { modelPriceUsd: modelPrice, spotGapPct: spotGap });
  const unknownShare = exitPools.filter((p) => p.dexKind === "unknown").reduce((s, p) => s + p.reserveUsd!, 0) / total;
  if (unknownShare > 0.3 && size > o.unknownDexShare * Y) return refuse(size, "UNKNOWN_DEX_LARGE_SIZE", { modelPriceUsd: modelPrice, spotGapPct: spotGap });

  // 5. R1: constant-product sale
  const a2 = (size / modelPrice) * (1 - fee);
  const out = (Y * a2) / (X + a2);
  const haircut = 1 - out / size;

  const poolsUsed = exitPools.map((p) => p.address);
  const tx24h = exitPools.reduce((s, p) => s + (p.tx24h ?? 0), 0);

  // 6. Concentrated pools widen the answer, they never narrow it
  const concentrated = exitPools.filter((p) => p.dexKind !== "cpmm").reduce((s, p) => s + p.reserveUsd!, 0) / total;
  if (concentrated > 0.3) {
    const width = Math.max(o.minWidthPts, o.widthFactor * haircut);
    return {
      sizeUsd: size, method: "R3_interval", confidence: "low", exitValueUsd: out,
      exitLowUsd: out * (1 - width), exitHighUsd: Math.min(size, out * (1 + width)), haircut, refusal: null, refusalText: null,
      modelPriceUsd: modelPrice, spotGapPct: spotGap, poolsUsed,
      assumptions: [...assumptions, "concentrated-liquidity pool: shown as a range, not a point"],
    };
  }
  const confidence = size <= 0.02 * Y && tx24h >= 100 ? "high" : size <= 0.05 * Y ? "medium" : "low";
  return {
    sizeUsd: size, method: "R1_cpmm_reserves", confidence, exitValueUsd: out, exitLowUsd: out, exitHighUsd: out, haircut,
    refusal: null, refusalText: null, modelPriceUsd: modelPrice, spotGapPct: spotGap, poolsUsed, assumptions,
  };
}

export const CURVE_SIZES = Array.from({ length: 12 }, (_, i) => Math.round(Math.pow(10, (i * 5) / 11) * 100) / 100);

export function exitCurve(input: Omit<ExitInput, "sizeUsd">, o: EngineOptions = DEFAULT_OPTIONS): ExitCurve {
  const points: CurvePoint[] = CURVE_SIZES.map((s) => ({ sizeUsd: s, est: estimateExit({ ...input, sizeUsd: s }, o) }));
  const ok = points.filter((p) => p.est.haircut !== null && p.est.haircut <= o.targetHaircut);
  return {
    mint: input.token.mint,
    points,
    recommendedMaxUsd: ok.length ? Math.max(...ok.map((p) => p.sizeUsd)) : null,
    targetHaircut: o.targetHaircut,
    asOf: input.token.asOf,
  };
}
