/* eslint-disable @typescript-eslint/no-explicit-any -- reads untyped CoinGecko onchain JSON; every field is read defensively */
// "Before you buy" token check: who holds it, whether the supply can be inflated, and which way recent trades lean.
// Pure functions turn three CoinGecko onchain responses (token info, top holders, recent trades) into plain-language
// findings. Anything the data does not hold is reported as unknown, never guessed. Not advice, not a safety guarantee.

export type Level = "ok" | "watch" | "warn" | "unknown";
export interface Finding { id: string; level: Level; title: string; detail: string }
export interface TokenCheck {
  headline: string;
  findings: Finding[];
  holders: { count: number | null; top10Pct: number | null; largestNonPoolPct: number | null; largestIsPool: boolean };
  flow: { trades: number; buyUsd: number; sellUsd: number; sellShare: number | null; minutes: number | null; anomalous: number };
  authorities: { mint: "active" | "none" | "unknown"; freeze: "active" | "none" | "unknown" };
  source: "live" | "fixture";
  capturedAt: string;
}

const num = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const yn = (v: unknown): "active" | "none" | "unknown" => (v === "yes" ? "active" : v === "no" ? "none" : "unknown");
const pct = (n: number) => `${n >= 10 ? n.toFixed(0) : n.toFixed(1)}%`;
const usd = (n: number) => (n >= 1e6 ? `$${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `$${(n / 1e3).toFixed(1)}k` : `$${Math.round(n)}`);

export const MIN_TRADES = 30;

export function analyzeToken(input: { info: any; holders: any; trades: any }): Omit<TokenCheck, "source" | "capturedAt"> {
  const a = input.info?.data?.attributes ?? null;
  const list: any[] = input.holders?.data?.attributes?.holders ?? [];
  const trades: any[] = input.trades?.data ?? [];
  const findings: Finding[] = [];

  // Holders. Holders labelled LP are liquidity pools, not people, so they do not count as whale risk.
  const count = num(a?.holders?.count);
  const top10Pct = num(a?.holders?.distribution_percentage?.top_10);
  const people = list.filter((h) => String(h?.label ?? "").toUpperCase() !== "LP");
  const biggest = people.map((h) => num(h?.percentage)).filter((n): n is number => n !== null).sort((x, y) => y - x)[0] ?? null;
  const largestIsPool = list.length > 0 && String(list[0]?.label ?? "").toUpperCase() === "LP";
  if (top10Pct === null && biggest === null) {
    findings.push({ id: "holders", level: "unknown", title: "Holders: not available", detail: "CoinGecko has no holder data for this token, so we cannot say how concentrated it is." });
  } else {
    const lvl: Level = (biggest ?? 0) >= 30 || (top10Pct ?? 0) >= 80 ? "warn" : (biggest ?? 0) >= 15 || (top10Pct ?? 0) >= 60 ? "watch" : "ok";
    const parts = [
      top10Pct !== null ? `The 10 biggest holders own ${pct(top10Pct)} of the supply` : null,
      biggest !== null ? `the largest single wallet (not a liquidity pool) holds ${pct(biggest)}` : null,
      count !== null ? `${count.toLocaleString("en-US")} wallets hold it in total` : null,
    ].filter(Boolean);
    findings.push({
      id: "holders", level: lvl,
      title: lvl === "ok" ? "Ownership is spread out" : lvl === "watch" ? "A few wallets hold a lot" : "Very concentrated ownership",
      detail: `${parts.join("; ")}. ${lvl === "ok" ? "" : "If a big holder sells, the price can move a lot."}`.trim(),
    });
  }

  // Authorities (read by CoinGecko from the token itself).
  const authorities = { mint: yn(a?.mint_authority), freeze: yn(a?.freeze_authority) };
  if (authorities.mint === "unknown" && authorities.freeze === "unknown") {
    findings.push({ id: "authority", level: "unknown", title: "Creator powers: not available", detail: "We could not read whether the creator can print more tokens or freeze wallets." });
  } else {
    const bad = [authorities.mint === "active" ? "print more of this token" : null, authorities.freeze === "active" ? "freeze wallets so they cannot sell" : null].filter(Boolean);
    findings.push(bad.length
      ? { id: "authority", level: "watch", title: "The creator keeps some powers", detail: `Someone can still ${bad.join(" and ")}. Large, established tokens sometimes keep these for good reasons, but for a new token it is a risk.` }
      : { id: "authority", level: "ok", title: "No creator powers left", detail: "Nobody can print more of this token or freeze wallets." });
  }
  if (a?.is_honeypot === "yes") findings.push({ id: "honeypot", level: "warn", title: "Flagged as a honeypot", detail: "CoinGecko marks this token as one that cannot be sold. Do not buy it." });

  // Recent trade flow. Anomalous trades (flagged by CoinGecko) are counted but not weighed.
  let buyUsd = 0, sellUsd = 0, n = 0, anomalous = 0, lo = Infinity, hi = -Infinity;
  for (const t of trades) {
    const x = t?.attributes ?? {};
    if (x.is_anomalous) { anomalous++; continue; }
    const v = num(x.volume_in_usd), ts = Date.parse(x.block_timestamp);
    if (v === null || v < 0 || (x.kind !== "buy" && x.kind !== "sell")) continue;
    n++;
    if (x.kind === "buy") buyUsd += v; else sellUsd += v;
    if (Number.isFinite(ts)) { lo = Math.min(lo, ts); hi = Math.max(hi, ts); }
  }
  const minutes = hi > lo ? Math.max(1, Math.round((hi - lo) / 60000)) : null;
  const total = buyUsd + sellUsd;
  const sellShare = n >= MIN_TRADES && total > 0 ? sellUsd / total : null;
  if (sellShare === null) {
    findings.push({ id: "flow", level: "unknown", title: "Recent trades: too few to read", detail: n === 0 ? "CoinGecko returned no recent trades for this token. That usually means it barely trades." : `Only ${n} recent trades, which is not enough to say which way they lean.` });
  } else {
    const lvl: Level = sellShare >= 0.7 ? "warn" : sellShare >= 0.58 ? "watch" : "ok";
    const span = minutes ? ` in the last ${minutes < 120 ? `${minutes} minute${minutes === 1 ? "" : "s"}` : `${Math.round(minutes / 60)} hours`}` : "";
    findings.push({
      id: "flow", level: lvl,
      title: lvl === "ok" ? "Buying and selling look balanced" : lvl === "watch" ? "Selling is ahead of buying" : "Mostly selling right now",
      detail: `Across ${n} recent trades${span}, ${usd(sellUsd)} was sold and ${usd(buyUsd)} was bought (${pct(sellShare * 100)} sells by value). This is a short window, not a trend.`,
    });
  }
  if (anomalous > 0) findings.push({ id: "anomalous", level: "watch", title: `${anomalous} trades flagged as unusual`, detail: "CoinGecko marked these as anomalous (for example price outliers). They are left out of the numbers above." });

  const worst = findings.some((f) => f.level === "warn") ? "warn" : findings.some((f) => f.level === "watch") ? "watch" : findings.every((f) => f.level === "unknown") ? "unknown" : "ok";
  const headline = { warn: "Be careful: something here deserves a second look.", watch: "Worth a look before you buy.", ok: "Nothing alarming in what we can see. That is not a guarantee.", unknown: "We cannot say much about this token." }[worst];
  return {
    headline, findings,
    holders: { count, top10Pct, largestNonPoolPct: biggest, largestIsPool },
    flow: { trades: n, buyUsd, sellUsd, sellShare, minutes, anomalous },
    authorities,
  };
}
