// Builds VALIDATION.md from a raw run. Usage: npx tsx scripts/report.mts [validation/raw-....json]
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const file = process.argv[2] ?? "validation/" + readdirSync("validation").filter((f) => f.startsWith("raw-")).sort().pop();
interface ValidationRow {
  mint: string;
  sizeUsd: number;
  predictedHaircut: number | null;
  predictedLow: number | null;
  predictedHigh: number | null;
  method: string;
  dexKind: string;
  dexId: string;
  band: string;
  jupiterBaselineGap?: number | null;
  jupiterOk: boolean;
  jupiterHaircut: number | null;
  refusal: string | null;
}
const raw = JSON.parse(readFileSync(file, "utf8")) as { rows: ValidationRow[]; ranAt: string };
const rows = raw.rows;

const q = (xs: number[], p: number) => { if (!xs.length) return NaN; const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * (s.length - 1) + 0.5))]; };
const f = (x: number, d = 1) => (Number.isFinite(x) ? x.toFixed(d) : "n/a");

// Amended protocol: a row is "reliable" only if Jupiter's own $10 quote is within 25% of CoinGecko's spot value.
// Otherwise Jupiter did not route the token sensibly and the relative haircut is meaningless.
const reliable = (r: ValidationRow) => r.jupiterBaselineGap === undefined || (r.jupiterBaselineGap !== null && r.jupiterBaselineGap <= 0.25);
const scoredAll = rows.filter((r) => r.predictedHaircut !== null && r.jupiterOk && r.jupiterHaircut !== null);
const scored = scoredAll.filter(reliable);
const excluded = scoredAll.filter((r) => !reliable(r));
const err = (r: ValidationRow) => (r.predictedHaircut! - r.jupiterHaircut!) * 100; // signed, percentage points

function table(title: string, key: (r: ValidationRow) => string, keys: string[]) {
  let md = `### ${title}\n\n| group | n | median abs error (pts) | p90 abs error (pts) | bias (pts, + = we overstate haircut) |\n|---|---|---|---|---|\n`;
  for (const k of keys) {
    const g = scored.filter((r) => key(r) === k);
    const a = g.map((r) => Math.abs(err(r)));
    md += `| ${k} | ${g.length} | ${f(q(a, 0.5))} | ${f(q(a, 0.9))} | ${f(g.length ? g.reduce((s, r) => s + err(r), 0) / g.length : NaN)} |\n`;
  }
  return md + "\n";
}

const sizes = [10, 100, 1000, 10000].map(String);
const methods = [...new Set(scored.map((r) => r.method))];
const kinds = [...new Set(scored.map((r) => r.dexKind))];
const bands = [...new Set(rows.map((r) => r.band))];

const intervals = scored.filter((r) => r.method === "R3_interval" && r.predictedLow !== null && r.predictedHigh !== null);
const inside = intervals.filter((r) => r.jupiterHaircut >= Math.min(r.predictedLow, r.predictedHigh) - 1e-9 && r.jupiterHaircut <= Math.max(r.predictedLow, r.predictedHigh) + 1e-9);

const refused = rows.filter((r) => r.refusal);
const goodRefusal = refused.filter((r) => !r.jupiterOk || (r.jupiterHaircut !== null && r.jupiterHaircut > 0.25));
const bySize = (s: number) => rows.filter((r) => r.sizeUsd === s);

let md = `# Validation: Safaigiri exit estimate vs Jupiter quotes

Run: ${raw.ranAt} · source file \`${file}\` · protocol: \`VALIDATION_PROTOCOL.md\` (written before results).
Tokens sampled: ${new Set(rows.map((r) => r.mint)).size} · rows: ${rows.length} · scored (we estimated AND Jupiter quoted): ${scored.length}.

**Read this first.** The measured haircut is relative to Jupiter's own $10 quote, so a price-basis difference between CoinGecko and Jupiter cancels out. Jupiter quotes are indicative, not executed trades. Everything below is one pass; it is a snapshot, not a guarantee.

`;
md += `**Reference check.** Rows scored with a reliable Jupiter baseline: ${scored.length}. Excluded because Jupiter's own $10 quote was more than 25% away from CoinGecko's spot value: ${excluded.length} rows across ${new Set(excluded.map((r) => r.mint)).size} tokens (mostly very new pools Jupiter does not route sensibly). Unfiltered results are shown below the main tables so nothing is hidden.\n\n`;
md += table("By trade size (reliable reference only)", (r) => String(r.sizeUsd), sizes);
md += table("By method used", (r) => r.method, methods);
md += table("By pool type (our DEX-id mapping; a proposal, not verified)", (r) => r.dexKind, kinds);

const widths = intervals.map((r) => Math.abs(r.predictedLow - r.predictedHigh) * 100);
md += `### Ranges (concentrated pools)\n\nIntervals scored: ${intervals.length}. Measured haircut fell inside our range: ${inside.length} (${f(intervals.length ? (inside.length / intervals.length) * 100 : NaN, 0)}%). Mean range width: ${f(widths.length ? widths.reduce((a, b) => a + b, 0) / widths.length : NaN)} points of haircut (a range that is always right but very wide is not useful; the width is the cost of that coverage).\n\n`;

md += `### Unfiltered (every scored row, including unreliable Jupiter baselines)\n\n| size | n | median abs error (pts) | p90 abs error (pts) | worst (pts) |\n|---|---|---|---|---|\n`;
for (const s of [10, 100, 1000, 10000]) {
  const a = scoredAll.filter((r) => r.sizeUsd === s).map((r) => Math.abs(err(r)));
  md += `| $${s} | ${a.length} | ${f(q(a, 0.5))} | ${f(q(a, 0.9))} | ${f(a.length ? Math.max(...a) : NaN)} |\n`;
}
md += `\n`;

md += `### Refusals\n\n| size | rows | refused | refusal rate |\n|---|---|---|---|\n`;
for (const s of [10, 100, 1000, 10000]) {
  const g = bySize(s); const r = g.filter((x) => x.refusal);
  md += `| $${s} | ${g.length} | ${r.length} | ${f(g.length ? (r.length / g.length) * 100 : NaN, 0)}% |\n`;
}
md += `\nRefusal precision: of ${refused.length} refusals, ${goodRefusal.length} were cases where Jupiter had no route or the real haircut exceeded 25% (${f(refused.length ? (goodRefusal.length / refused.length) * 100 : NaN, 0)}%). A low number means we refuse tokens that were actually easy to sell.\n\n`;

md += `### Refusal reasons\n\n| reason | count |\n|---|---|\n`;
const reasons = new Map<string, number>();
for (const r of refused) reasons.set(r.refusal, (reasons.get(r.refusal) ?? 0) + 1);
for (const [k, v] of [...reasons].sort((a, b) => b[1] - a[1])) md += `| ${k} | ${v} |\n`;

md += `\n### Ten worst estimates\n\n| token | size | pool type | method | predicted haircut | Jupiter haircut | error (pts) |\n|---|---|---|---|---|---|---|\n`;
for (const r of [...scored].sort((a, b) => Math.abs(err(b)) - Math.abs(err(a))).slice(0, 10))
  md += `| ${r.mint.slice(0, 6)}… | $${r.sizeUsd} | ${r.dexKind} (${r.dexId}) | ${r.method} | ${f(r.predictedHaircut * 100)}% | ${f(r.jupiterHaircut * 100)}% | ${f(err(r))} |\n`;

md += `\n### Sample by band\n\n| band | tokens |\n|---|---|\n`;
for (const b of bands) md += `| ${b} | ${new Set(rows.filter((r) => r.band === b).map((r) => r.mint)).size} |\n`;
md += `\nCells with few rows (n under 10) are not enough to support a claim; they are shown so you can see where data is thin.\n`;

writeFileSync("VALIDATION.md", md);
console.log(md.split("\n").slice(0, 40).join("\n"));
