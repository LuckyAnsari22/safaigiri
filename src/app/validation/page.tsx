import { TopBar } from "../components/TopBar";
import { Attribution } from "../components/Attribution";
import { promises as fs } from "node:fs";
import path from "node:path";
import { Suspense } from "react";

// Renders the generated VALIDATION.md (built by `npx tsx scripts/report.mts` from raw Jupiter-vs-estimate data).
function renderTable(lines: string[], key: number) {
  const rows = lines.map((l) => l.split("|").slice(1, -1).map((c) => c.trim()));
  const [head, , ...body] = rows;
  return (
    <div key={key} style={{ overflowX: "auto", margin: "8px 0 16px" }}>
      <table className="plain">
        <thead><tr>{head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
        <tbody>{body.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className="mono">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

async function Report() {
  const md = await fs.readFile(path.join(process.cwd(), "VALIDATION.md"), "utf8").catch(() => "");
  const lines = md.split(/\r?\n/);
  const out: React.ReactNode[] = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l.startsWith("|")) {
      const block: string[] = [];
      while (i < lines.length && lines[i].startsWith("|")) block.push(lines[i++]);
      i--;
      out.push(renderTable(block, i));
    } else if (l.startsWith("# ")) out.push(<h1 key={i}>{l.slice(2)}</h1>);
    else if (l.startsWith("### ")) out.push(<h3 key={i}>{l.slice(4)}</h3>);
    else if (l.trim()) out.push(<p key={i} style={{ margin: "6px 0" }}>{l.replace(/\*\*/g, "")}</p>);
  }
  return <>{out.length ? out : <p className="muted">No validation report has been generated yet.</p>}</>;
}

export default function Validation() {
  return (
    <main className="wrap" id="main">
      <TopBar />
      <hr className="tear" />
      <Suspense fallback={<p className="muted">Loading report…</p>}><Report /></Suspense>
      <p className="footer">Reference quotes from Jupiter are indicative. <Attribution /> · Market data provided by <a href="https://www.coingecko.com/en/api">CoinGecko</a>; on-chain data provided by <a href="https://www.geckoterminal.com">GeckoTerminal</a>.</p>
    </main>
  );
}
