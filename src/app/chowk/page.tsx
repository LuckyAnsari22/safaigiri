import Link from "next/link";
import { TopBar } from "../components/TopBar";
import { Attribution } from "../components/Attribution";
import { AttestDesk, LabelDesk, MuharDesk, PrivacyDesk, SafeChecklist, ThagiDesk } from "./Stations";

export const metadata = { title: "Safai Chowk: Safaigiri" };

export default function Chowk() {
  return (
    <main className="wrap" id="main">
      <TopBar />
      <hr className="tear" />
      <h1>Safai Chowk</h1>
      <p className="muted" style={{ maxWidth: 620 }}>
        Dusty has opened a stall in the market square, like the neighbourhood kabadiwala: weigh the junk fairly, sort it, and hand it over on paper so nobody is cheated.
        In your wallet the junk is dust tokens and empty accounts. Each desk below is one step of that honest trade. Everything on this page runs in your browser and uploads nothing.
      </p>
      <ol className="mono muted" style={{ fontSize: 13, margin: "8px 0 0 18px" }}>
        <li><Link href="/">Taul and Safai</Link>: weigh your tokens, then clean up (home page)</li>
        <li>Pehchaan: who sent it, and prove who you are (below)</li>
        <li>Thagi desk: spot the scam before it spots you (below)</li>
        <li>Muhar: seal and verify papers (below)</li>
        <li><Link href="/verify">Raseed</Link>: check a receipt against the chain</li>
      </ol>
      <ThagiDesk />
      <PrivacyDesk />
      <LabelDesk />
      <AttestDesk />
      <MuharDesk />
      <SafeChecklist />
      <p className="footer"><Attribution /> · <Link href="/">Back to the scanner</Link></p>
    </main>
  );
}
