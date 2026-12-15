"use client";

import { useEffect, useState } from "react";

/** Self-check: open /diag and send a screenshot when something on the site does not work. Reads only browser capabilities. */
export default function Diag() {
  const [rows, setRows] = useState<[string, string][]>([["JavaScript running", "checking…"]]);
  useEffect(() => {
    const t = setTimeout(() => {
    const w = window as unknown as { phantom?: { solana?: unknown }; solana?: unknown; solflare?: unknown; backpack?: unknown };
    const v = document.createElement("video");
    let gl = "no";
    try { const c = document.createElement("canvas"); gl = c.getContext("webgl2") ? "webgl2" : c.getContext("webgl") ? "webgl" : "no"; } catch { gl = "error"; }
    const out: [string, string][] = [
      ["JavaScript running", "yes"],
      ["Address", location.origin],
      ["Browser", navigator.userAgent.replace(/\s+/g, " ").slice(0, 110)],
      ["Phantom wallet detected", w.phantom?.solana || w.solana ? "yes" : "NO: no wallet extension in this browser"],
      ["Solflare / Backpack", (w.solflare ? "solflare " : "") + (w.backpack ? "backpack" : "") || "none"],
      ["MP4 (H.264) playback", v.canPlayType('video/mp4; codecs="avc1.42E01E"') || "NO"],
      ["WebGL (3D background)", gl],
      ["Reduced motion (OS)", matchMedia("(prefers-reduced-motion: reduce)").matches ? "on (ignored by this site now)" : "off"],
      ["Site mode", document.documentElement.dataset.mode ?? "unknown"],
      ["Secure context", String(window.isSecureContext)],
    ];
    setRows(out);
    }, 0);
    return () => clearTimeout(t);
  }, []);
  return (
    <main className="wrap" id="main">
      <h1 className="demo-h">Diagnostics</h1>
      <p className="lede">Send a screenshot of this page if something does not work.</p>
      <div className="card"><table className="mono" style={{ fontSize: 14, width: "100%" }}><tbody>
        {rows.map(([k, v]) => <tr key={k}><td style={{ padding: "4px 10px 4px 0", whiteSpace: "nowrap" }}><b>{k}</b></td><td>{v}</td></tr>)}
      </tbody></table></div>
    </main>
  );
}
