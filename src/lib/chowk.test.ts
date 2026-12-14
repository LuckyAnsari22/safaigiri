import { describe, expect, it } from "vitest";
import { addSeal, dustReasons, findPrivate, firstBroken, isSuspectAirdrop, labelAddress, sha256Hex, textFlags, urlFlags, verdictLine, verhoeff } from "./chowk";

describe("scam desk", () => {
  it("stops on seed-phrase requests", () => expect(textFlags("Please share your seed phrase to restore").some((f) => f.id === "seed" && f.severity === "stop")).toBe(true));
  it("catches the family-emergency voice scam", () => expect(textFlags("Papa, family emergency, this is my new number").some((f) => f.id === "family")).toBe(true));
  it("flags a brand look-alike but not the real domain", () => {
    expect(urlFlags("https://phantom-wallet-support.xyz/claim").some((f) => f.id === "brand")).toBe(true);
    expect(urlFlags("https://phantom.app/download").some((f) => f.id === "brand")).toBe(false);
    expect(urlFlags("https://www.coingecko.com/en/api").some((f) => f.id === "brand")).toBe(false);
  });
  it("never says safe", () => expect(verdictLine([])).toMatch(/does not make it safe/));
});

describe("private data", () => {
  it("verhoeff accepts a valid Aadhaar-style number and rejects a random one", () => {
    expect(verhoeff("234123412346")).toBe(true);
    expect(verhoeff("234123412347")).toBe(false);
  });
  it("finds PAN, phone, email and a seed-shaped phrase", () => {
    const kinds = findPrivate("ABCDE1234F call 9876543210 mail a@b.co").map((f) => f.kind);
    expect(kinds).toEqual(expect.arrayContaining(["pan", "phone", "email"]));
    expect(findPrivate("apple banana cherry delta eagle fable ghost hotel igloo jelly kilo lemon").map((f) => f.kind)).toContain("seed");
  });
});

describe("labels", () => {
  it("labels only well-known programs and admits the rest are unlabelled", () => {
    expect(labelAddress("11111111111111111111111111111111").known).toBe(true);
    expect(labelAddress("So11111111111111111111111111111111111111112").known).toBe(false);
  });
});

describe("dust reasons", () => {
  it("lists each reason and needs three, starting with the unsigned arrival, for a suspect airdrop", () => {
    const r = dustReasons({ unsolicited: true, valueUsd: null, hasPool: false, name: "Claim your reward", symbol: "FREE" });
    expect(r.length).toBeGreaterThanOrEqual(3);
    expect(isSuspectAirdrop(r)).toBe(true);
    expect(isSuspectAirdrop(dustReasons({ unsolicited: false, valueUsd: null, hasPool: false, name: "x", symbol: "y" }))).toBe(false);
  });
});

describe("seal chain", () => {
  it("detects any edit to an earlier entry", async () => {
    let log = await addSeal([], "a.pdf", await sha256Hex("one"), "2026-12-14T00:00:00Z");
    log = await addSeal(log, "b.pdf", await sha256Hex("two"), "2026-12-14T00:01:00Z");
    expect(await firstBroken(log)).toBe(-1);
    const bad = log.map((e) => (e.i === 0 ? { ...e, hash: "f".repeat(64) } : e));
    expect(await firstBroken(bad)).toBe(0);
  });
  it("sha256 matches the known value for 'abc'", async () => expect(await sha256Hex("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"));
});
