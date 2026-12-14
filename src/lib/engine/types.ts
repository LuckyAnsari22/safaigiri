// Shared by the Safaigiri and Exit Check surfaces. Every number here is Safaigiri's own estimate,
// never a CoinGecko field.
export type DexKind = "cpmm" | "clmm" | "dlmm" | "unknown";
// R2_trades is reserved and never produced: no trade-based estimator exists. Trades feed only the wash-trade check.
export type Method = "R1_cpmm_reserves" | "R2_trades" | "R3_interval" | "R4_refuse";
export type Confidence = "high" | "medium" | "low";

export type RefusalReason =
  | "NO_POOL" | "NO_RESERVE" | "POSITION_TOO_LARGE" | "POOL_TOO_NEW"
  | "TOO_FEW_TRADES" | "TOKEN_EXTENSION" | "FREEZE_AUTHORITY"
  | "PRICE_DISAGREEMENT" | "ANOMALOUS_VOLUME" | "UNKNOWN_DEX_LARGE_SIZE" | "DATA_UNAVAILABLE";

export interface PoolInfo {
  address: string;
  dexId: string;
  dexKind: DexKind;
  quoteSymbol: string; // symbol of the OTHER token in the pool
  isExitGrade: boolean; // the other token is SOL, USDC or USDT
  reserveUsd: number | null; // CoinGecko reserve_in_usd (total, both sides)
  priceUsd: number | null; // price of the token being sold, as this pool quotes it
  feeBps: number | null;
  volume24hUsd: number | null;
  tx24h: number | null;
  createdAt: string | null;
  anomalousShare: number | null;
}

export interface EngineToken {
  mint: string;
  symbol: string | null;
  decimals: number;
  program: "spl-token" | "token-2022";
  extensions: string[];
  freezeAuthority: "yes" | "no" | "unknown";
  mintAuthority: "yes" | "no" | "unknown";
  priceUsd: number | null;
  asOf: string;
}

export interface ExitInput {
  token: EngineToken;
  pools: PoolInfo[];
  sizeUsd: number;
  now?: number; // ms epoch, injectable for deterministic tests
}

export interface ExitEstimate {
  sizeUsd: number;
  method: Method;
  confidence: Confidence;
  exitValueUsd: number | null;
  exitLowUsd: number | null;
  exitHighUsd: number | null;
  haircut: number | null; // 0..1
  refusal: RefusalReason | null;
  refusalText: string | null;
  modelPriceUsd: number | null;
  spotGapPct: number | null;
  poolsUsed: string[];
  assumptions: string[];
}

export interface CurvePoint { sizeUsd: number; est: ExitEstimate }

export interface ExitCurve {
  mint: string;
  points: CurvePoint[];
  recommendedMaxUsd: number | null;
  targetHaircut: number;
  asOf: string;
}

export interface EngineOptions {
  defaultFeeBps: number; // TUNE
  maxPositionShareOfSide: number; // TUNE: refuse above this share of the hard side
  unknownDexShare: number; // TUNE
  minPoolAgeHours: number; // TUNE
  maxAnomalousShare: number; // TUNE
  maxPoolPriceSpread: number; // TUNE
  maxSpotGap: number; // TUNE
  minWidthPts: number; // TUNE
  widthFactor: number; // TUNE
  targetHaircut: number;
}

export const DEFAULT_OPTIONS: EngineOptions = {
  defaultFeeBps: 30,
  maxPositionShareOfSide: 0.2,
  unknownDexShare: 0.02,
  minPoolAgeHours: 1,
  maxAnomalousShare: 0.5,
  maxPoolPriceSpread: 0.1,
  maxSpotGap: 0.25,
  minWidthPts: 0.03,
  widthFactor: 1.0,
  targetHaircut: 0.05,
};
