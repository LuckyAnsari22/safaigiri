"use client";

import { useEffect, useState } from "react";
import type { TokenCheck, Level } from "@/lib/tokencheck";
import { Attribution } from "./Attribution";

const MARK: Record<Level, { sym: string; word: string }> = { ok: { sym: "✓", word: "Fine" }, watch: { sym: "!", word: "Look closer" }, warn: { sym: "✕", word: "Careful" }, unknown: { sym: "?", word: "Unknown" } };

/** Plain-language "before you buy" check. Colour is never the only signal: each row has a symbol and a word. */
export function TokenCheckCard({ mint }: { mint: string }) {
  const [d, setD] = useState<TokenCheck | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    fetch(`/api/check/${mint}`).then(async (r) => { const j = await r.json(); if (!live) return; if (!r.ok) setErr(j.error ?? "Lookup failed"); else setD(j); })
      .catch(() => live && setErr("We could not reach the data service. Nothing was changed."));
    return () => { live = false; };
  }, [mint]);

  if (err) return <section className="card" aria-label="Before you buy"><h2>Before you buy</h2><p className="muted">{err}</p></section>;
  if (!d) return <section className="card" aria-busy="true" aria-label="Before you buy"><h2>Before you buy</h2><p className="muted">Reading holders and recent trades…</p></section>;
  return (
    <section className="card tcheck" aria-label="Before you buy">
      <h2>Before you buy</h2>
      <p style={{ fontWeight: 600 }}>{d.headline}</p>
      <ul className="tc-list">
        {d.findings.map((f) => (
          <li key={f.id} className={`tc-${f.level}`}>
            <span className="tc-mark" aria-hidden>{MARK[f.level].sym}</span>
            <div><strong><span className="sr-only">{MARK[f.level].word}: </span>{f.title}</strong><div className="muted">{f.detail}</div></div>
          </li>
        ))}
      </ul>
      <p className="muted" style={{ fontSize: 12 }}>
        {d.source === "fixture" ? `Snapshot from ${new Date(d.capturedAt).toLocaleString()}. ` : ""}This is information, not advice, and “nothing flagged” does not mean safe. <Attribution /> · On-chain data provided by <a href="https://www.geckoterminal.com">GeckoTerminal</a>.
      </p>
    </section>
  );
}
