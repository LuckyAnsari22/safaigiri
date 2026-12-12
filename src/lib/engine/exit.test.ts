import { describe, expect, it } from "vitest";
import { estimateExit, exitCurve } from "./exit";
import type { EngineToken, ExitInput, PoolInfo } from "./types";

const NOW = Date.parse("2026-12-11T12:00:00Z");
const token = (o: Partial<EngineToken> = {}): EngineToken => ({
  mint: "MintAddr", symbol: "TST", decimals: 6, program: "spl-token", extensions: [],
  freezeAuthority: "no", mintAuthority: "no", priceUsd: 1, asOf: "2026-12-11T12:00:00Z", ...o,
});
const pool = (o: Partial<PoolInfo> = {}): PoolInfo => ({
  address: "P1", dexId: "raydium", dexKind: "cpmm", quoteSymbol: "SOL", isExitGrade: true, reserveUsd: 100000,
  priceUsd: 1, feeBps: 30, volume24hUsd: 50000, tx24h: 500, createdAt: "2026-01-01T00:00:00Z", anomalousShare: 0, ...o,
});
const run = (size: number, pools = [pool()], t = token()) =>
  estimateExit({ token: t, pools, sizeUsd: size, now: NOW } satisfies ExitInput);

describe("worked example from the spec (Y = $50,000, price $1, fee 30 bps)", () => {
  const rows: [number, number, number][] = [
    [10, 9.968, 0.0032],
    [100, 99.502, 0.005],
    [500, 493.579, 0.01284],
    [1000, 977.509, 0.0225],
    [10000, 8312.49, 0.1688],
  ];
  for (const [size, out, hc] of rows)
    it(`$${size} returns about $${out}`, () => {
      const e = run(size);
      expect(e.refusal).toBeNull();
      expect(e.exitValueUsd!).toBeCloseTo(out, 2);
      expect(e.haircut!).toBeCloseTo(hc, 3);
    });
  it("$10,000 is exactly on the 20% boundary and allowed; $10,001 is refused", () => {
    expect(run(10000).refusal).toBeNull();
    expect(run(10001).refusal).toBe("POSITION_TOO_LARGE");
  });
  it("thin pool example: $4,300 pool, $120 sale is about $113.33 (5.6%)", () => {
    const e = run(120, [pool({ reserveUsd: 4300 })]);
    expect(e.exitValueUsd!).toBeCloseTo(113.33, 1);
    expect(e.haircut!).toBeCloseTo(0.056, 2);
  });
});

describe("refusals", () => {
  it("no pools", () => expect(run(100, []).refusal).toBe("NO_POOL"));
  it("null reserves", () => expect(run(100, [pool({ reserveUsd: null })]).refusal).toBe("NO_RESERVE"));
  it("non exit-grade quote only", () => expect(run(100, [pool({ isExitGrade: false })]).refusal).toBe("NO_RESERVE"));
  it("missing token price", () => expect(run(100, [pool()], token({ priceUsd: null })).refusal).toBe("DATA_UNAVAILABLE"));
  it("token-2022 transfer fee", () =>
    expect(run(100, [pool()], token({ program: "token-2022", extensions: ["TransferFeeConfig"] })).refusal).toBe("TOKEN_EXTENSION"));
  it("freeze authority is a warning, not a refusal", () => {
    const e = run(100, [pool()], token({ freezeAuthority: "yes" }));
    expect(e.refusal).toBeNull();
    expect(e.assumptions.join(" ")).toContain("freeze");
  });
  it("pool younger than an hour", () =>
    expect(run(100, [pool({ createdAt: "2026-12-11T11:30:00Z" })]).refusal).toBe("POOL_TOO_NEW"));
  it("mostly anomalous volume", () => expect(run(100, [pool({ anomalousShare: 0.8 })]).refusal).toBe("ANOMALOUS_VOLUME"));
  it("model price far from spot", () => expect(run(100, [pool({ priceUsd: 2 })], token({ priceUsd: 1 })).refusal).toBe("PRICE_DISAGREEMENT"));
  it("dominant pools disagree by more than 10%", () =>
    expect(run(100, [pool({ address: "A", priceUsd: 1 }), pool({ address: "B", priceUsd: 1.3, reserveUsd: 90000 })]).refusal).toBe("PRICE_DISAGREEMENT"));
  it("unknown dex refuses large sizes but allows small", () => {
    const unk = [pool({ dexKind: "unknown" })];
    expect(run(5000, unk).refusal).toBe("UNKNOWN_DEX_LARGE_SIZE");
    expect(run(100, unk).refusal).toBeNull();
  });
});

describe("concentrated pools", () => {
  it("return a range, never a point", () => {
    const e = run(1000, [pool({ dexKind: "clmm" })]);
    expect(e.method).toBe("R3_interval");
    expect(e.exitLowUsd!).toBeLessThan(e.exitValueUsd!);
    expect(e.exitHighUsd!).toBeGreaterThan(e.exitValueUsd!);
    expect(e.confidence).toBe("low");
  });
});

describe("curve", () => {
  it("is monotonic over non-refused points", () => {
    const c = exitCurve({ token: token(), pools: [pool()], now: NOW });
    const ok = c.points.filter((p) => p.est.haircut !== null);
    expect(ok.length).toBeGreaterThan(5);
    for (let i = 1; i < ok.length; i++) {
      expect(ok[i].est.exitValueUsd!).toBeGreaterThanOrEqual(ok[i - 1].est.exitValueUsd!);
      expect(ok[i].est.haircut!).toBeGreaterThanOrEqual(ok[i - 1].est.haircut! - 1e-12);
    }
  });
  it("recommended max keeps the haircut at or under 5%", () => {
    const c = exitCurve({ token: token(), pools: [pool()], now: NOW });
    expect(c.recommendedMaxUsd).not.toBeNull();
    const at = c.points.find((p) => p.sizeUsd === c.recommendedMaxUsd)!;
    expect(at.est.haircut!).toBeLessThanOrEqual(0.05);
  });
  it("is deterministic for the same input", () => {
    const i = { token: token(), pools: [pool()], now: NOW };
    expect(JSON.stringify(exitCurve(i))).toBe(JSON.stringify(exitCurve(i)));
  });
});
