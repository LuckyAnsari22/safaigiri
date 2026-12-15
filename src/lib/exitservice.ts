// Server-side: builds the Exit Check payload (curve + evidence) for one token, live or from a recorded fixture.
import { promises as fs } from "node:fs";
import path from "node:path";
import { exitCurve } from "./engine/exit";
import type { EngineToken, ExitCurve, PoolInfo } from "./engine/types";
import { fetchExitData } from "./exitdata";

export interface ExitPayload {
  token: EngineToken;
  pools: PoolInfo[];
  curve: ExitCurve;
  source: "live" | "fixture";
  capturedAt: string;
}

const fixturePath = (mint: string) => path.join(process.cwd(), "fixtures", `exit-${mint}.json`);
const MINT_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export function isMint(s: string) {
  return MINT_RE.test(s);
}

export async function getExitPayload(mint: string): Promise<ExitPayload> {
  if (!isMint(mint)) throw new Error("That is not a valid Solana token address.");
  if (process.env.DEMO_MODE === "1" || !process.env.COINGECKO_API_KEY) {
    try {
      return { ...JSON.parse(await fs.readFile(fixturePath(mint), "utf8")), source: "fixture" };
    } catch {
      throw new Error("Demo mode: no recorded snapshot for this token. Try one of the example tokens.");
    }
  }
  let d;
  try {
    d = await fetchExitData(mint);
  } catch (e) {
    // A flaky upstream should not break a recorded example token: fall back to its snapshot, and say so (source: "fixture").
    try { return { ...JSON.parse(await fs.readFile(fixturePath(mint), "utf8")), source: "fixture" }; } catch { throw e; }
  }
  const payload: ExitPayload = {
    token: d.token,
    pools: d.pools,
    curve: exitCurve({ token: d.token, pools: d.pools }),
    source: "live",
    capturedAt: new Date().toISOString(),
  };
  if (process.env.RECORD_FIXTURES === "1") {
    await fs.mkdir(path.dirname(fixturePath(mint)), { recursive: true });
    await fs.writeFile(fixturePath(mint), JSON.stringify(payload, null, 2));
  }
  return payload;
}
