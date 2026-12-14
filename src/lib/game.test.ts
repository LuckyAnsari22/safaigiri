import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { ACHIEVEMENTS, FIELD_TYPES, LEVELS, XP_RULES, applyEvent, fieldType, initialState, levelOf, meetTypes, tidinessScore, tidyBucket, type GameEvent } from "./game";

describe("game rules", () => {
  it("no event is about selling, burning, spending or doing transactions", () => {
    for (const k of Object.keys(XP_RULES)) expect(k).not.toMatch(/sell|burn|spend|swap|trade|close_done|tx_sent|sign/i);
  });
  it("pays XP only up to each event's cap", () => {
    let s = initialState();
    for (let i = 0; i < 10; i++) s = applyEvent(s, "evidence_opened").state;
    expect(s.xp).toBe(XP_RULES.evidence_opened.xp * XP_RULES.evidence_opened.max);
  });
  it("unlocks an achievement exactly once", () => {
    let r = applyEvent(initialState(), "scan_done");
    expect(r.unlockedNow.map((a) => a.id)).toEqual(["first-discovery"]);
    r = applyEvent(r.state, "scan_done");
    expect(r.unlockedNow).toHaveLength(0);
  });
  it("Patient Investor needs a keep decision, never a burn", () => {
    const a = ACHIEVEMENTS.find((x) => x.id === "patient-investor")!;
    expect(a.rule).toMatch(/keep/i);
    const c = initialState().counts;
    expect(a.when({ ...c, kept_after_review: 1 })).toBe(true);
    expect(a.when(c)).toBe(false);
  });
  it("every achievement is reachable from the defined events", () => {
    let s = initialState();
    for (const e of Object.keys(XP_RULES) as GameEvent[]) for (let i = 0; i < XP_RULES[e].max; i++) s = applyEvent(s, e).state;
    expect(Object.keys(s.unlocked).sort()).toEqual(ACHIEVEMENTS.map((a) => a.id).sort());
  });
  it("max XP lines up with the top level being reachable", () => {
    const max = Object.values(XP_RULES).reduce((t, r) => t + r.xp * r.max, 0);
    expect(max).toBeGreaterThanOrEqual(LEVELS[LEVELS.length - 1].at);
  });
  it("levels step up with XP", () => {
    expect(levelOf(0).name).toBe("New Explorer");
    expect(levelOf(20).name).toBe("Archive Scout");
    expect(levelOf(10_000).next).toBeNull();
  });
  it("tidiness follows the published formula", () => {
    expect(tidinessScore({ healthy: 0, empty: 0, dust: 0, unknown: 0 })).toBeNull();
    expect(tidinessScore({ healthy: 10, empty: 0, dust: 0, unknown: 0 })).toBe(100);
    expect(tidinessScore({ healthy: 5, empty: 3, dust: 2, unknown: 0 })).toBe(50);
    expect(tidinessScore({ healthy: 0, empty: 4, dust: 6, unknown: 0 })).toBe(0);
    expect(tidinessScore({ healthy: 6, empty: 0, dust: 0, unknown: 4 })).toBe(80); // unknown counts half
  });
  it("destroying unpriced tokens is not a shortcut: unknown tokens are never bucketed as dust", () => {
    expect(tidyBucket({ balance: 3, verdict: "review", ruleId: "REVIEW_CANNOT_ESTIMATE" })).toBe("unknown");
    expect(tidyBucket({ balance: 0, verdict: "close", ruleId: "CLOSE_EMPTY" })).toBe("empty");
    expect(tidyBucket({ balance: 3, verdict: "burn", ruleId: "BURN_HARD_TO_SELL" })).toBe("dust");
    expect(tidyBucket({ balance: 3, verdict: "exit", ruleId: "EXIT_OK" })).toBe("healthy");
  });
  it("game code contains no randomness (no loot boxes, spins or random rewards)", () => {
    for (const f of ["game.ts", "scene.ts"]) expect(readFileSync(new URL(`./${f}`, import.meta.url), "utf8")).not.toMatch(/Math\.random|crypto\.getRandomValues/);
  });
  it("has no streak, daily, countdown or expiry concept", () => {
    const src = readFileSync(new URL("./game.ts", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
    expect(src).not.toMatch(/streak|daily|countdown|expires|leaderboard/i);
  });
  it("progress state never holds a wallet, mint, symbol or amount", () => {
    const keys = JSON.stringify(Object.keys(initialState()).concat(Object.keys(initialState().field)));
    expect(keys).not.toMatch(/wallet|mint|address|symbol|balance|lamport|usd/i);
  });
  it("thin_ice and frozen_read give badges but no XP", () => {
    expect(XP_RULES.thin_ice.xp + XP_RULES.frozen_read.xp).toBe(0);
  });
});

describe("field guide", () => {
  const base = { balance: 5, ruleId: "EXIT_OK", freezeAuthority: "no", refusal: null, haircut: 0.01 };
  it("classifies from the engine's output", () => {
    expect(fieldType({ ...base, balance: 0 })).toBe("empty");
    expect(fieldType(base)).toBe("healthy");
    expect(fieldType({ ...base, haircut: 0.2 })).toBe("thin");
    expect(fieldType({ ...base, refusal: "NO_POOL", haircut: null })).toBe("stuck");
    expect(fieldType({ ...base, freezeAuthority: "yes" })).toBe("frozen");
    expect(fieldType({ ...base, refusal: "TOKEN_EXTENSION", haircut: null })).toBe("frozen");
    expect(fieldType({ ...base, ruleId: "KEEP_CORE", haircut: null })).toBe("healthy");
  });
  it("says nothing when it cannot tell", () => {
    expect(fieldType({ ...base, haircut: null })).toBeNull();
  });
  it("pays XP once per new kind, nothing for empty, and unlocks Field Naturalist at four", () => {
    let s = initialState();
    s = meetTypes(s, ["empty", "empty"]).state;
    expect(s.xp).toBe(0);
    s = meetTypes(s, ["healthy", "healthy", "thin"]).state;
    expect(s.xp).toBe(10);
    s = meetTypes(s, ["healthy"]).state;
    expect(s.xp).toBe(10);
    const r = meetTypes(s, ["stuck", "frozen"]);
    expect(r.state.xp).toBe(20);
    expect(r.unlockedNow.map((a) => a.id)).toContain("field-naturalist");
  });
  it("can be completed with no transaction events at all", () => {
    expect(FIELD_TYPES.every((f) => !/tx|sell|burn/.test(f.id))).toBe(true);
  });
});
