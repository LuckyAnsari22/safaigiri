import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchExitData } from "./exitdata";
import { getExitPayload } from "./exitservice";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("fetchExitData upstream failures", () => {
  it("rejects when CoinGecko market data is unavailable instead of returning empty live data", async () => {
    vi.stubEnv("COINGECKO_API_KEY", "test-key");
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request) => {
      if (String(input).includes("coingecko")) return new Response("{}", { status: 401 });
      return Response.json({ jsonrpc: "2.0", result: { value: null } });
    }));

    await expect(fetchExitData("JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN"))
      .rejects.toThrow("CoinGecko 401");
  });

  it("returns a clearly labelled fixture when live market data fails", async () => {
    vi.stubEnv("COINGECKO_API_KEY", "test-key");
    vi.stubEnv("DEMO_MODE", "");
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request) => {
      if (String(input).includes("coingecko")) return new Response("{}", { status: 401 });
      return Response.json({ jsonrpc: "2.0", result: { value: null } });
    }));

    const payload = await getExitPayload("DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263");

    expect(payload.source).toBe("fixture");
    expect(payload.pools.length).toBeGreaterThan(0);
  });
});