import { ImageResponse } from "next/og";
import { estimateExit } from "@/lib/engine/exit";
import { getExitPayload } from "@/lib/exitservice";

// 1200x630 share card: "You would get about $Y at $X", our own estimate. Shows no wallet data.
export async function GET(request: Request, { params }: { params: Promise<{ mint: string }> }) {
  const { mint } = await params;
  const size = Math.min(100000, Math.max(1, Number(new URL(request.url).searchParams.get("size")) || 100));
  let symbol = `${mint.slice(0, 4)}…${mint.slice(-4)}`;
  let line = "No estimate available";
  let sub = "We will not guess when the data is thin.";
  try {
    const p = await getExitPayload(mint);
    symbol = p.token.symbol ?? symbol;
    const e = estimateExit({ token: p.token, pools: p.pools, sizeUsd: size });
    if (e.exitValueUsd !== null && e.haircut !== null) {
      line = `You would get about $${e.exitValueUsd < 100 ? e.exitValueUsd.toFixed(2) : Math.round(e.exitValueUsd)}`;
      sub = `selling $${size} of ${symbol}: ${(e.haircut * 100).toFixed(1)}% lost to the market`;
    } else sub = e.refusalText ?? sub;
  } catch { /* fall through to the neutral card */ }

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#f7f3ea", color: "#1b1b1b", padding: 64, fontFamily: "monospace" }}>
        <div style={{ display: "flex", fontSize: 36, fontWeight: 700 }}>safaigiri</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 84, fontWeight: 700, letterSpacing: -2 }}>{line}</div>
          <div style={{ display: "flex", fontSize: 34, color: "#5f5a50", marginTop: 12 }}>{sub}</div>
        </div>
        <div style={{ display: "flex", fontSize: 24, color: "#5f5a50", borderTop: "3px dashed #d9d2c3", paddingTop: 20 }}>
          Estimate by Safaigiri. Data provided by CoinGecko.
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
