import { limit } from "@/lib/guard";
import { cgGet } from "@/lib/exitdata";
import { getExitPayload } from "@/lib/exitservice";
import { estimateExit } from "@/lib/engine/exit";

export const maxDuration = 60;

const SIZE = 1000;
const num = (v: unknown) => { const n = Number(v); return v === null || v === undefined || v === "" || !Number.isFinite(n) ? null : n; };

/**
 * Hype vs Reality scout. Chains three CoinGecko Analyst calls:
 *  1. /onchain/pools/megafilter  (find Solana pools that are pumping and trading)
 *  2. /onchain/networks/solana/tokens/{mint}/pools + token_price (per token, via the exit engine)
 *  3. our own exit model at a fixed $1,000 sale
 * Surface numbers (price, 24h move, market cap) come from step 1; reality (pool reserve, haircut) from 2-3.
 */
export async function GET(request: Request) {
  const blocked = limit(request, 40, 4, "scout");
  if (blocked) return Response.json({ error: blocked }, { status: 429 });
  const mode = new URL(request.url).searchParams.get("mode") === "stocks" ? "stocks" : "pumping";
  try {
    let pools: any[] = []; // eslint-disable-line @typescript-eslint/no-explicit-any
    const tokens = new Map<string, any>(); // eslint-disable-line @typescript-eslint/no-explicit-any
    if (mode === "pumping") {
      const q = "networks=solana&price_change_percentage_min=20&price_change_percentage_duration=24h&reserve_in_usd_min=3000&h24_volume_usd_min=20000&sort=h24_volume_usd_desc&include=base_token&page=1";
      const j = await cgGet(`/onchain/pools/megafilter?${q}`);
      const seenM = new Set<string>();
      pools = (j.data ?? []).filter((x: any) => { const id = x.relationships?.base_token?.data?.id; if (!id || seenM.has(id)) return false; seenM.add(id); return true; }); // eslint-disable-line @typescript-eslint/no-explicit-any
      for (const t of j.included ?? []) if (t.type === "token") tokens.set(t.id, t.attributes);
    } else {
      const names = ["NVDAx", "TSLAx", "SPYx", "AAPLx"];
      const found = await Promise.all(names.map((n) => cgGet(`/onchain/search/pools?query=${n}&network=solana&include=base_token`).catch(() => ({ data: [], included: [] }))));
      const seen = new Set<string>();
      for (const j of found) {
        for (const t of j.included ?? []) if (t.type === "token") tokens.set(t.id, t.attributes);
        for (const p of (j.data ?? [])) {
          const id = p.relationships?.base_token?.data?.id as string;
          const sym = tokens.get(id)?.symbol as string | undefined;
          if (!id || seen.has(id) || !sym || !/x$/i.test(sym)) continue;
          seen.add(id); pools.push(p);
        }
      }
    }
    const rows = await Promise.all(pools.slice(0, 8).map(async (p) => {
      const a = p.attributes;
      const tid = p.relationships?.base_token?.data?.id as string;
      const mint = tid?.replace(/^solana_/, "");
      const meta = tokens.get(tid) ?? {};
      let haircut: number | null = null, exitUsd: number | null = null, refusal: string | null = null, refusalText: string | null = null;
      let reserve = num(a.reserve_in_usd);
      try {
        const payload = await getExitPayload(mint);
        const est = estimateExit({ token: payload.token, pools: payload.pools, sizeUsd: SIZE });
        haircut = est.haircut ?? null; exitUsd = est.exitValueUsd ?? null; refusal = est.refusal ?? null; refusalText = est.refusalText ?? null;
        reserve = payload.pools.reduce((s: number, x: { reserveUsd?: number | null }) => s + (x.reserveUsd ?? 0), 0) || reserve;
      } catch { refusal = "no-data"; refusalText = "No usable pool data."; }
      return {
        mint, symbol: meta.symbol ?? (a.name as string).split(" / ")[0], name: meta.name ?? a.name,
        priceUsd: num(a.base_token_price_usd), change24h: num(a.price_change_percentage?.h24),
        marketCapUsd: num(a.market_cap_usd), fdvUsd: num(a.fdv_usd), poolReserveUsd: reserve,
        volume24hUsd: num(a.volume_usd?.h24), createdAt: a.pool_created_at ?? null,
        sizeUsd: SIZE, exitUsd, haircut, refusal, refusalText,
      };
    }));
    return Response.json({ mode, capturedAt: new Date().toISOString(), rows });
  } catch (e) {
    return Response.json({ error: (e instanceof Error ? e.message : "Scout failed").slice(0, 200) }, { status: 502 });
  }
}
