/* eslint-disable @typescript-eslint/no-explicit-any -- test fixtures are loose JSON */
import { describe, expect, it } from "vitest";
import { analyzeToken } from "./tokencheck";

const trade = (kind: string, v: number, anomalous = false, t = "2026-12-14T10:00:00Z") => ({ attributes: { kind, volume_in_usd: String(v), is_anomalous: anomalous, block_timestamp: t } });
const many = (kind: string, v: number, n: number) => Array.from({ length: n }, (_, i) => trade(kind, v, false, `2026-12-14T10:${String(i % 60).padStart(2, "0")}:00Z`));
const holders = (rows: any[]) => ({ data: { attributes: { holders: rows } } });
const info = (o: any = {}) => ({ data: { attributes: { holders: { count: 100, distribution_percentage: { top_10: 40 } }, mint_authority: "no", freeze_authority: "no", ...o } } });

describe("analyzeToken", () => {
  it("ignores LP-labelled holders for whale risk", () => {
    const r = analyzeToken({ info: info(), holders: holders([{ percentage: "40", label: "LP" }, { percentage: "5", label: null }]), trades: { data: [] } });
    expect(r.holders.largestNonPoolPct).toBe(5);
    expect(r.holders.largestIsPool).toBe(true);
    expect(r.findings.find((f) => f.id === "holders")!.level).toBe("ok");
  });
  it("warns on a huge single wallet", () => {
    const r = analyzeToken({ info: info(), holders: holders([{ percentage: "56", label: null }]), trades: { data: [] } });
    expect(r.findings.find((f) => f.id === "holders")!.level).toBe("warn");
  });
  it("says unknown, not ok, when holder data is missing", () => {
    const r = analyzeToken({ info: { data: { attributes: {} } }, holders: null, trades: null });
    expect(r.findings.every((f) => f.level === "unknown")).toBe(true);
    expect(r.headline).toMatch(/cannot say/);
  });
  it("reads active creator powers as a watch item", () => {
    const r = analyzeToken({ info: info({ mint_authority: "yes", freeze_authority: "yes" }), holders: holders([]), trades: { data: [] } });
    const f = r.findings.find((x) => x.id === "authority")!;
    expect(f.level).toBe("watch");
    expect(f.detail).toMatch(/print more/);
    expect(f.detail).toMatch(/freeze/);
  });
  it("refuses to read flow from too few trades", () => {
    const r = analyzeToken({ info: info(), holders: holders([]), trades: { data: many("sell", 100, 10) } });
    expect(r.flow.sellShare).toBeNull();
    expect(r.findings.find((f) => f.id === "flow")!.level).toBe("unknown");
  });
  it("weighs sells by value and flags heavy selling", () => {
    const r = analyzeToken({ info: info(), holders: holders([]), trades: { data: [...many("sell", 100, 30), ...many("buy", 10, 30)] } });
    expect(r.flow.sellShare).toBeCloseTo(3000 / 3300, 5);
    expect(r.findings.find((f) => f.id === "flow")!.level).toBe("warn");
  });
  it("counts anomalous trades but leaves them out of the numbers", () => {
    const t = [...many("buy", 10, 30), trade("sell", 1_000_000, true)];
    const r = analyzeToken({ info: info(), holders: holders([]), trades: { data: t } });
    expect(r.flow.anomalous).toBe(1);
    expect(r.flow.sellUsd).toBe(0);
  });
  it("flags a honeypot", () => {
    const r = analyzeToken({ info: info({ is_honeypot: "yes" }), holders: holders([]), trades: { data: [] } });
    expect(r.headline).toMatch(/careful/);
  });
  it("ignores malformed trades without throwing", () => {
    expect(() => analyzeToken({ info: info(), holders: holders([]), trades: { data: [{}, { attributes: { kind: "buy", volume_in_usd: "x" } }, null] } })).not.toThrow();
  });
});
