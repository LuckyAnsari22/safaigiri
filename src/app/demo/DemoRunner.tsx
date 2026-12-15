"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { DEMO_CASES, judge, type DemoCase } from "@/lib/democases";

interface Est { exitValueUsd: number | null; haircut: number | null; refusal: string | null; refusalText: string | null; method: string; confidence: string }
type Run = { state: "idle" } | { state: "busy" } | { state: "done"; est: Est; source: string } | { state: "error"; msg: string };

const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function DemoRunner() {
  const [runs, setRuns] = useState<Record<string, Run>>({});
  const [all, setAll] = useState(false);

  const run = useCallback(async (c: DemoCase) => {
    setRuns((r) => ({ ...r, [c.id]: { state: "busy" } }));
    try {
      const res = await fetch(`/api/exit/${c.mint}?size=${c.sizeUsd}`);
      const j = await res.json();
      if (!res.ok || !j.estimateAtSize) throw new Error(j.error ?? "No estimate came back.");
      setRuns((r) => ({ ...r, [c.id]: { state: "done", est: j.estimateAtSize, source: j.source } }));
    } catch (e) {
      setRuns((r) => ({ ...r, [c.id]: { state: "error", msg: e instanceof Error ? e.message : "Failed" } }));
    }
  }, []);

  const runAll = async () => {
    setAll(true);
    for (const c of DEMO_CASES) { await run(c); await wait(650); }
    setAll(false);
  };

  const done = DEMO_CASES.filter((c) => runs[c.id]?.state === "done");
  const passed = done.filter((c) => { const r = runs[c.id]; return r?.state === "done" && judge(c, r.est).pass; }).length;

  return (
    <section aria-labelledby="cases-h">
      <div className="demo-head">
        <h2 id="cases-h">Test cases</h2>
        <div className="demo-actions">
          <span className="mono demo-score" aria-live="polite">{done.length ? `${passed}/${done.length} as expected` : "not run yet"}</span>
          <button className="btn" onClick={runAll} disabled={all}>{all ? "Running…" : "Run all 6"}</button>
        </div>
      </div>
      <ol className="cases">
        {DEMO_CASES.map((c) => {
          const r = runs[c.id] ?? { state: "idle" as const };
          const verdict = r.state === "done" ? judge(c, r.est) : null;
          const refused = r.state === "done" && r.est.refusal;
          const ratio = r.state === "done" && r.est.exitValueUsd ? Math.max(0.04, Math.min(1, r.est.exitValueUsd / c.sizeUsd)) : 0;
          return (
            <li key={c.id} className={`case ${verdict ? (verdict.pass ? "ok" : "drift") : ""}`}>
              <div className="case-id mono">{c.id}</div>
              <div className="case-main">
                <h3>{c.title} <span className="mono muted">· {usd(c.sizeUsd)} position</span></h3>
                <p className="muted">{c.why}</p>
                <div className="case-bars" aria-live="polite">
                  <div className="bar-row"><span className="mono">chart says</span><div className="bar"><i style={{ width: "100%" }} /></div><b className="mono">{usd(c.sizeUsd)}</b></div>
                  {r.state === "done" && !refused && (
                    <div className="bar-row bad"><span className="mono">sale returns</span><div className="bar"><i style={{ width: `${ratio * 100}%` }} /></div><b className="mono">{r.est.exitValueUsd ? usd(r.est.exitValueUsd) : "n/a"}</b></div>
                  )}
                  {refused && <div className="bar-row refuse"><span className="mono">sale returns</span><div className="bar hatch"><em className="mono">NO BUYER THAT DEEP</em></div><b className="mono">refused</b></div>}
                  {r.state === "busy" && <div className="bar-row"><span className="mono">asking the pool…</span><div className="bar"><i className="scan" /></div></div>}
                  {r.state === "error" && <p className="err">{r.msg}</p>}
                </div>
                {r.state === "done" && (
                  <p className="mono case-read">
                    {refused ? r.est.refusalText ?? "Refused." : `haircut ${((r.est.haircut ?? 0) * 100).toFixed(1)}% · ${r.est.confidence} confidence`} · {r.source === "live" ? "live data" : "recorded snapshot"}
                  </p>
                )}
              </div>
              <div className="case-side">
                {verdict && <span className={`chip ${verdict.pass ? "exit" : "review"}`}>{verdict.pass ? "PASS" : "DRIFT"}</span>}
                {verdict && <span className="mono muted case-vl">{verdict.label}</span>}
                <button className="btn ghost" onClick={() => run(c)} disabled={r.state === "busy" || all}>{r.state === "done" ? "Rerun" : "Run"}</button>
                <Link className="mono" href={`/token/${c.mint}`}>Open lab →</Link>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
