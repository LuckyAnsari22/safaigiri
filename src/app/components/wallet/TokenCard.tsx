"use client";

import Link from "next/link";
import type { ScanResult } from "@/lib/scan";
import { useGame } from "../../game/GameProvider";
import { fieldType } from "@/lib/game";
import { Attribution } from "../Attribution";
import { useLang } from "../Lang";

type Row = ScanResult["rows"][number];
const money = (n: number | null) => (n === null ? "unpriced" : n < 100 ? `$${n.toFixed(2)}` : `$${Math.round(n).toLocaleString("en-US")}`);

const KIND: Record<string, string> = { sell: "Exit ticket", close: "Empty drawer", burn: "Permanent", keep: "Archive specimen" };

export const rowType = (r: Row) => ({ balance: r.holding.balance, ruleId: r.decision.ruleId, freezeAuthority: r.token?.freezeAuthority ?? null, refusal: r.estimate?.refusal ?? null, haircut: r.estimate?.haircut ?? null });

/** One token as a collectible specimen. Each verdict looks like a different object; unknowns are plainly incomplete. */
export function TokenCard({ r, index, onEvidence, asOf, source }: { r: Row; index: number; onEvidence: (addr: string) => void; asOf?: string; source?: "live" | "fixture" }) {
  const { award } = useGame();
  const [lang] = useLang();
  const v = r.decision.verdict;
  const unknown = r.decision.ruleId === "KEEP_CANNOT_ESTIMATE" || r.decision.ruleId === "KEEP_NO_DATA";
  const sym = r.holding.symbol ?? `${r.holding.address.slice(0, 4)}…${r.holding.address.slice(-4)}`;
  const cls = unknown ? "spec-unknown" : `spec-${v}`;

  return (
    <div className={`spec ${cls}`} style={{ ["--i" as string]: index }}>
      {unknown && <span className="stamp">WE WILL NOT GUESS</span>}
      <div>
        <span className="kind">
          {v === "close" && <span className="drawer" aria-hidden />}
          {unknown ? "Incomplete specimen" : KIND[v]} · <span className={`chip ${v}`}>{v}</span>
        </span>
        <p style={{ margin: "6px 0 0" }}><strong>{sym}</strong>{" "}
          <span className="muted mono" style={{ fontSize: 12 }}>{r.holding.address.slice(0, 4)}…{r.holding.address.slice(-4)}</span>
        </p>
        <p style={{ margin: "4px 0 0" }} lang={lang === "hi" && r.decision.reasonHi ? "hi-Latn" : "en"}>{lang === "hi" && r.decision.reasonHi ? r.decision.reasonHi : r.decision.reason}</p>
        {v === "burn" && <p className="muted" style={{ fontSize: 13, margin: "4px 0 0" }}>Burning cannot be undone. It is never done without your explicit confirmation.</p>}
        <details onToggle={(e) => { if ((e.target as HTMLDetailsElement).open) { award("evidence_opened"); onEvidence(r.holding.address); if (unknown) award("refusal_seen"); if (fieldType(rowType(r)) === "frozen") award("frozen_read"); } }}>
          <summary style={{ fontSize: 13 }}>Why this verdict?</summary>
          <p className="muted mono" style={{ fontSize: 12, marginTop: 4 }}>
            rule {r.decision.ruleId}
            {r.token?.liquidityUsd != null && ` · best pool ${money(r.token.liquidityUsd)}`}
            {r.estimate && ` · method ${r.estimate.method} (${r.estimate.confidence})`}
            {r.decision.flags.length > 0 && ` · flags: ${r.decision.flags.join(", ")}`}
          </p>
          <p className="muted mono" style={{ fontSize: 12 }}>
            data: CoinGecko wallet balances{r.token ? ", token pools, token price" : ""} · {source === "fixture" ? "recorded snapshot" : "live"}{asOf ? ` · ${new Date(asOf).toLocaleString()}` : ""} · rent from Solana RPC · <Attribution />
          </p>
          {r.estimate?.assumptions.map((a) => <p key={a} className="muted" style={{ fontSize: 12 }}>• {a}</p>)}
          {r.holding.balance > 0 && <Link href={`/token/${r.holding.address}`} style={{ fontSize: 13 }}>Open the Liquidity Lab for this token →</Link>}
        </details>
      </div>
      <div className="mono" style={{ textAlign: "right" }}>{money(r.holding.valueUsd)}</div>
    </div>
  );
}
