// Server-side: the "before you buy" token check, live from CoinGecko or from a recorded fixture.
import { promises as fs } from "node:fs";
import path from "node:path";
import { cgGet } from "./exitdata";
import { isMint } from "./exitservice";
import { analyzeToken, type TokenCheck } from "./tokencheck";

const fixturePath = (mint: string) => path.join(process.cwd(), "fixtures", `tokencheck-${mint}.json`);

export async function getTokenCheck(mint: string): Promise<TokenCheck> {
  if (!isMint(mint)) throw new Error("That is not a valid Solana token address.");
  if (process.env.DEMO_MODE === "1" || !process.env.COINGECKO_API_KEY) {
    try {
      return { ...JSON.parse(await fs.readFile(fixturePath(mint), "utf8")), source: "fixture" };
    } catch {
      throw new Error("Demo mode: no recorded snapshot for this token. Try one of the example tokens.");
    }
  }
  const base = `/onchain/networks/solana/tokens/${mint}`;
  // Each call may fail on its own (new tokens often have no holder data); a failure becomes "unknown", not an error.
  const [info, holders, trades] = await Promise.all([cgGet(`${base}/info`).catch(() => null), cgGet(`${base}/top_holders`).catch(() => null), cgGet(`${base}/trades`).catch(() => null)]);
  if (!info && !holders && !trades) throw new Error("The price service is busy or unreachable. Nothing was changed. Try again in a moment.");
  const out: TokenCheck = { ...analyzeToken({ info, holders, trades }), source: "live", capturedAt: new Date().toISOString() };
  if (process.env.RECORD_FIXTURES === "1") {
    await fs.mkdir(path.dirname(fixturePath(mint)), { recursive: true });
    await fs.writeFile(fixturePath(mint), JSON.stringify(out, null, 2));
  }
  return out;
}
