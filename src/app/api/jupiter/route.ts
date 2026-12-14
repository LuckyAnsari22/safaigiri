// Live Jupiter reference quote at a chosen size, relative to a $10 quote, so the UI can overlay it on our curve.
// Keyless V1 quote; falls back to the other host. Quotes are indicative, not executed trades.
import { limit } from "@/lib/guard";
import { isMint, getExitPayload } from "@/lib/exitservice";

const USDC = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const HOSTS = ["https://api.jup.ag/swap/v1/quote", "https://lite-api.jup.ag/swap/v1/quote"];

async function quoteUsd(mint: string, decimals: number, price: number, sizeUsd: number): Promise<number | null> {
  const amount = BigInt(Math.max(1, Math.round((sizeUsd / price) * 10 ** decimals)));
  for (const h of HOSTS) {
    try {
      const r = await fetch(`${h}?inputMint=${mint}&outputMint=${USDC}&amount=${amount}&slippageBps=50`, { cache: "no-store" });
      if (!r.ok) continue;
      const j = await r.json();
      if (j.outAmount) return Number(j.outAmount) / 1e6;
    } catch { /* try next host */ }
  }
  return null;
}

export async function GET(request: Request) {
  const u = new URL(request.url);
  const mint = u.searchParams.get("mint") ?? "";
  const size = Number(u.searchParams.get("size"));
  if (!isMint(mint) || !(size > 0)) return Response.json({ error: "Bad request." }, { status: 400 });
  const blocked = limit(request, 0, 20, "jup");
  if (blocked) return Response.json({ available: false, reason: blocked });
  try {
    const { token } = await getExitPayload(mint);
    if (!token.priceUsd) return Response.json({ available: false, reason: "No price for this token." });
    const [base, at] = [await quoteUsd(mint, token.decimals, token.priceUsd, 10), await quoteUsd(mint, token.decimals, token.priceUsd, size)];
    if (base === null || at === null) return Response.json({ available: false, reason: "Jupiter has no route for this token right now." });
    const baselineGap = 1 - base / 10;
    return Response.json({
      available: true,
      outUsd: at,
      haircutVs10: 1 - at / size / (base / 10),
      baselineGap,
      reliable: baselineGap <= 0.25, // Jupiter's own $10 quote must be near spot, else the comparison is meaningless
      at: new Date().toISOString(),
    });
  } catch (e) {
    return Response.json({ available: false, reason: (e instanceof Error ? e.message : "Quote failed").slice(0, 160) });
  }
}
