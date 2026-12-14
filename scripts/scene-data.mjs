// Builds docs/scene-data.json from the recorded fixtures only. Nothing is invented: every number comes from a fixture,
// and a field the fixtures do not hold is written as null with a reason. Run: node scripts/scene-data.mjs
import fs from "node:fs";
const dir = "fixtures", out = [];
const pick = (pts, size) => pts.reduce((b, p) => (Math.abs(p.sizeUsd - size) < Math.abs(b.sizeUsd - size) ? p : b));
for (const f of fs.readdirSync(dir).filter((x) => x.startsWith("exit-")).sort()) {
  const j = JSON.parse(fs.readFileSync(`${dir}/${f}`, "utf8"));
  const t = j.token, pools = j.pools ?? [], pts = j.curve?.points ?? [];
  const exitGrade = pools.filter((p) => p.isExitGrade);
  const sizes = [100, 1000, 10000].map((s) => {
    const p = pts.length ? pick(pts, s) : null; const e = p?.est;
    return { askedUsd: s, usedPointUsd: p?.sizeUsd ?? null, exitValueUsd: e?.exitValueUsd ?? null, exitLowUsd: e?.exitLowUsd ?? null, exitHighUsd: e?.exitHighUsd ?? null, haircutPct: e?.haircut != null ? +(e.haircut * 100).toFixed(2) : null, method: e?.method ?? null, confidence: e?.confidence ?? null, refusal: e?.refusal ?? null, refusalText: e?.refusalText ?? null, assumptions: e?.assumptions ?? [] };
  });
  const ages = exitGrade.map((p) => p.createdAt).filter(Boolean).sort();
  out.push({
    scene3_cards: {
      identity: { mint: t.mint, symbol: t.symbol, decimals: t.decimals, program: t.program, extensions: t.extensions, mintAuthority: t.mintAuthority, freezeAuthority: t.freezeAuthority, source: "chain (mint account) via the app's RPC read" },
      market: { priceUsd: t.priceUsd, asOf: t.asOf, source: "CoinGecko onchain token price" },
      liquidity: { poolsFound: pools.length, exitGradePools: exitGrade.length, exitGradeReserveUsd: Math.round(exitGrade.reduce((a, p) => a + (p.reserveUsd || 0), 0)), volume24hUsd: Math.round(pools.reduce((a, p) => a + (p.volume24hUsd || 0), 0)), tx24h: pools.reduce((a, p) => a + (p.tx24h || 0), 0), oldestExitGradePool: ages[0] ?? null, source: "CoinGecko onchain pools" },
      provenance: { value: null, reason: "Provenance is per token account of a wallet (who paid for it and when). A token alone has none. Needs a scanned wallet." },
      uncertainty: { recommendedMaxUsd: j.curve?.recommendedMaxUsd ?? null, targetHaircutPct: j.curve ? +(j.curve.targetHaircut * 100).toFixed(1) : null, note: "Derived by Safaigiri from the pool data; an estimate, not a quote." },
    },
    scene2_three_numbers_at_sizes: sizes,
    capturedAt: j.capturedAt, source: j.source,
  });
}
fs.mkdirSync("docs", { recursive: true });
fs.writeFileSync("docs/scene-data.json", JSON.stringify({ note: "Recorded snapshots, not live. Data by Coingecko API.", tokens: out }, null, 2));
for (const o of out) { const c = o.scene3_cards; const s = o.scene2_three_numbers_at_sizes.map((x) => (x.exitValueUsd != null ? "$" + x.usedPointUsd.toFixed(0) + "->$" + x.exitValueUsd.toFixed(0) + " (" + x.haircutPct + "%)" : "ask $" + x.askedUsd + " " + x.refusal)); console.log(c.identity.symbol ?? c.identity.mint.slice(0, 6), "price", c.market.priceUsd, "reserve$", c.liquidity.exitGradeReserveUsd, "pools", c.liquidity.exitGradePools + "/" + c.liquidity.poolsFound, "|", s.join(" | ")); }
