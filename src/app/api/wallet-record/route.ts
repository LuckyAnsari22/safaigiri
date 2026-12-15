import { limit } from "@/lib/guard";
import { cgGet } from "@/lib/exitdata";

export const maxDuration = 30;

const num = (v: unknown) => { const n = Number(v); return v === null || v === undefined || v === "" || !Number.isFinite(n) ? null : n; };

/**
 * Wallet record: CoinGecko's own PnL and trade history for a Solana wallet.
 *  - /onchain/wallets/{address}/pnl?networks=solana   (realized + unrealized per token)
 *  - /onchain/networks/solana/wallets/{address}/trades (recent swaps)
 * "Unrealized" is CoinGecko's mark-to-market at the quoted price. It assumes the bag sells at that price, which is the
 * assumption Safaigiri tests; we show both numbers next to each other and do not edit either one.
 */
export async function GET(request: Request) {
  const wallet = new URL(request.url).searchParams.get("wallet")?.trim() ?? "";
  if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(wallet)) return Response.json({ error: "Enter a valid Solana wallet address." }, { status: 400 });
  const blocked = limit(request, 3, 10, "wrec");
  if (blocked) return Response.json({ error: blocked }, { status: 429 });
  try {
    const [pnl, trades] = await Promise.all([
      cgGet(`/onchain/wallets/${wallet}/pnl?networks=solana`).catch(() => null),
      cgGet(`/onchain/networks/solana/wallets/${wallet}/trades`).catch(() => null),
    ]);
    const a = pnl?.data?.attributes;
    const stats: any[] = a?.token_stats ?? []; // eslint-disable-line @typescript-eslint/no-explicit-any
    const sym = new Map<string, string>(stats.map((t) => [t.address as string, (t.symbol as string) || ""]));
    const top = stats
      .map((t) => ({ symbol: t.symbol || (t.address as string).slice(0, 4), realizedUsd: num(t.realized_pnl_usd), unrealizedUsd: num(t.unrealized_pnl_usd), buys: t.total_buy_count ?? 0, sells: t.total_sell_count ?? 0 }))
      .sort((x, y) => Math.abs(y.realizedUsd ?? 0) + Math.abs(y.unrealizedUsd ?? 0) - Math.abs(x.realizedUsd ?? 0) - Math.abs(x.unrealizedUsd ?? 0))
      .slice(0, 5);
    const short = (m: string) => sym.get(m) || m.slice(0, 4) + "…";
    const recent = ((trades?.data ?? []) as any[]).slice(0, 6).map((t) => { // eslint-disable-line @typescript-eslint/no-explicit-any
      const x = t.attributes;
      return { at: x.block_timestamp, kind: x.kind, dex: x.pool_dex, from: short(x.from_token_address), to: short(x.to_token_address), usd: num(x.volume_in_usd), anomalous: !!x.is_anomalous };
    });
    return Response.json({
      available: (a?.total_tokens ?? 0) > 0 || recent.length > 0,
      realizedUsd: num(a?.total_realized_pnl_usd), unrealizedUsd: num(a?.total_unrealized_pnl_usd), tokens: a?.total_tokens ?? null,
      top, recent, capturedAt: new Date().toISOString(),
    });
  } catch (e) {
    return Response.json({ error: (e instanceof Error ? e.message : "Lookup failed").slice(0, 200) }, { status: 502 });
  }
}
