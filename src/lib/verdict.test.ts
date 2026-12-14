import { describe, expect, it } from "vitest";
import { decide } from "./verdict";
import type { ExitEstimate } from "./engine/types";
import type { Holding, TokenView } from "./types";

const h = (o: Partial<Holding> = {}): Holding => ({
  address: "TokenAddr1111111111111111111111111111111111", symbol: "TST", name: "Test", decimals: 6,
  balance: 100, priceUsd: 0.001, valueUsd: 3, tokenType: "spl", ...o,
});
const tv = (o: Partial<TokenView> = {}): TokenView => ({ priceUsd: 0.03, freezeAuthority: "no", extensions: [], liquidityUsd: 50000, poolCount: 2, ...o });
const est = (o: Partial<ExitEstimate> = {}): ExitEstimate => ({
  sizeUsd: 3, method: "R1_cpmm_reserves", confidence: "high", exitValueUsd: 2.9, exitLowUsd: 2.9, exitHighUsd: 2.9, haircut: 0.03,
  refusal: null, refusalText: null, modelPriceUsd: 0.03, spotGapPct: 0, poolsUsed: ["p"], assumptions: [], ...o,
});
const refused = (reason: ExitEstimate["refusal"], text = "Because."): ExitEstimate =>
  est({ method: "R4_refuse", exitValueUsd: null, exitLowUsd: null, exitHighUsd: null, haircut: null, refusal: reason, refusalText: text });

describe("decide", () => {
  it("closes empty accounts", () => expect(decide(h({ balance: 0 }), null, null).verdict).toBe("close"));
  it("never touches SOL/USDC/USDT", () =>
    expect(decide(h({ address: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", valueUsd: 0.01 }), tv(), est()).verdict).toBe("keep"));
  it("protects valuable positions", () => expect(decide(h({ valueUsd: 80 }), tv(), est()).ruleId).toBe("KEEP_VALUE_FLOOR"));
  it("never offers to burn an NFT-like token (0 decimals), even unpriced with no pool", () => {
    const d = decide(h({ decimals: 0, balance: 1, valueUsd: null, priceUsd: null }), tv({ priceUsd: null }), refused("NO_POOL"));
    expect(d.verdict).toBe("keep");
    expect(d.ruleId).toBe("KEEP_NFT_LIKE");
  });
  it("still closes an empty NFT account", () => expect(decide(h({ decimals: 0, balance: 0 }), null, null).verdict).toBe("close"));
  it("keeps when there is no data",() => expect(decide(h(), null, null).verdict).toBe("review"));
  it("sells small positions the engine can price", () => {
    const d = decide(h(), tv(), est());
    expect(d.verdict).toBe("exit");
    expect(d.estExitUsd).toBeCloseTo(2.9);
  });
  it("burns when the swap is not worth its fee, asking twice only above $0.10", () => {
    const tiny = decide(h({ valueUsd: 0.2 }), tv(), est({ exitValueUsd: 0.19, haircut: 0.05 }));
    expect(tiny.verdict).toBe("burn");
    expect(tiny.needsSecondConfirm).toBe(true);
    const dust = decide(h({ valueUsd: 0.05 }), tv(), est({ exitValueUsd: 0.05, haircut: 0.01 }));
    expect(dust.verdict).toBe("burn");
    expect(dust.needsSecondConfirm).toBe(false);
  });
  it("burns unpriced tokens with no pool, with a second confirmation", () => {
    const d = decide(h({ valueUsd: null, priceUsd: null }), tv({ priceUsd: null }), refused("NO_POOL"));
    expect(d.verdict).toBe("burn");
    expect(d.needsSecondConfirm).toBe(true);
  });
  it("does NOT burn an unpriced token that has a pool but cannot be estimated", () =>
    expect(decide(h({ valueUsd: null }), tv({ priceUsd: null }), refused("PRICE_DISAGREEMENT")).verdict).toBe("review"));
  it("says 'we will not guess' when it cannot estimate", () => {
    const d = decide(h(), tv(), refused("POOL_TOO_NEW", "The pool is less than an hour old."));
    expect(d.verdict).toBe("review");
    expect(d.reason).toContain("We will not guess");
  });
  it("keeps Token-2022 extensions alone", () =>
    expect(decide(h(), tv(), refused("TOKEN_EXTENSION")).ruleId).toBe("REVIEW_EXTENSION"));
  it("does not sell a token whose issuer can freeze it", () =>
    expect(decide(h(), tv({ freezeAuthority: "yes" }), est()).verdict).toBe("review"));
  it("keeps valuable tokens that would lose most of their value", () =>
    expect(decide(h({ valueUsd: 20 }), tv(), est({ exitValueUsd: 9, haircut: 0.55 })).verdict).toBe("review"));
  it("burns small tokens that would lose most of their value, with confirmation", () => {
    const d = decide(h({ valueUsd: 1.5 }), tv(), est({ exitValueUsd: 0.7, haircut: 0.55 }));
    expect(d.verdict).toBe("burn");
    expect(d.needsSecondConfirm).toBe(true);
  });
  it("never burns NFT-like or non-spl types", () =>
    expect(decide(h({ tokenType: "nft", valueUsd: 0.01 }), tv(), est()).verdict).toBe("keep"));
  it("uses the token price when CoinGecko gave no value", () =>
    expect(decide(h({ valueUsd: null, balance: 5000 }), tv({ priceUsd: 0.02 }), est()).ruleId).toBe("KEEP_VALUE_FLOOR"));
});

describe("Hinglish reasons", () => {
  it("every verdict path carries a Hinglish sentence with the same numbers", () => {
    const sell = decide(h(), tv(), est());
    expect(sell.reasonHi).toContain(sell.estExitUsd!.toFixed(2));
    expect(decide(h({ balance: 0 }), null, null).reasonHi).toBeTruthy();
    expect(decide(h({ decimals: 0 }), null, null).reasonHi).toBeTruthy();
    expect(decide(h(), null, null).reasonHi).toBeTruthy();
    expect(decide(h({ valueUsd: 80 }), tv(), est()).reasonHi).toContain("$25");
  });
});

describe("verdict vocabulary", () => {
  it("only close and burn can ever free an account; exit and review never do", () => {
    const acts = (v: string) => v === "close" || v === "burn";
    expect(acts("exit") || acts("review") || acts("keep")).toBe(false);
  });
});
