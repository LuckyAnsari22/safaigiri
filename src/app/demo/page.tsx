import Link from "next/link";
import { TopBar } from "../components/TopBar";
import { Attribution } from "../components/Attribution";
import { DemoRunner } from "./DemoRunner";

export const metadata = { title: "Demo: the liquidity illusion · Safaigiri" };

const BEATS = [
  ["01", "Price is not exit", "Balance × price assumes you can sell it all."],
  ["02", "Size moves price", "Bigger sale, bigger haircut."],
  ["03", "Some bags can't sell", "Past a point there is no buyer. We refuse to guess."],
  ["04", "Then clean up", "Close empty, burn dust. Practice, sign, receipt."],
];

const SCRIPT = [
  ["0:00", "Opening film plays. Say: “Every wallet shows a price. Nobody shows the exit.”"],
  ["0:20", "Run case A, then B. Deep pool vs famous-but-thin: same $20,000, very different cost."],
  ["0:55", "Run D, then E. Read the current estimate and refusal reason. Open the lab and drag the slider."],
  ["1:30", "Run F. The $1,000 sale is refused at this size. Read the reason; do not generalize beyond it."],
  ["1:50", "Back on the home page, Play sample wallet. State that its cleanup walkthrough is local and does not run an RPC simulation."],
  ["2:30", "Show the validation table, the Data by Coingecko API line and close. Do not imply a mainnet transaction was performed."],
];

export default function Demo() {
  return (
    <main className="wrap" id="main">
      <TopBar />
      <p className="kicker mono"><span className="live-dot" />the problem we solve</p>
      <h1 className="demo-h glitch" data-text="The liquidity illusion">The liquidity illusion</h1>
      <p className="lede">The chart says $20,000. What does a sale return?</p>

      <ol className="beats">
        {BEATS.map(([n, h, t]) => (
          <li key={n}><span className="mono beat-n">{n}</span><h2>{h}</h2><p>{t}</p></li>
        ))}
      </ol>

      <DemoRunner />

      <section className="card" aria-labelledby="wallet-h">
        <h2 id="wallet-h">Then a whole wallet</h2>
        <p className="muted">Made-up holdings, real rules. Marked SIMULATED.</p>
        <div className="slip-actions"><Link className="btn go" href="/?sample=1">Play sample wallet</Link><Link className="btn ghost" href="/">Scan a real wallet</Link></div>
      </section>

      <section className="card" aria-labelledby="script-h">
        <h2 id="script-h">3-minute recording script</h2>
        <ol className="script">
          {SCRIPT.map(([t, s]) => <li key={t}><span className="mono">{t}</span><span>{s}</span></li>)}
        </ol>
      </section>

      <p className="footer"><Attribution /></p>
    </main>
  );
}
