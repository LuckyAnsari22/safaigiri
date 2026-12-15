import { TopBar } from "../components/TopBar";
import { Attribution } from "../components/Attribution";
import { Scout } from "./Scout";

export const metadata = { title: "Hype vs Reality scout · Safaigiri" };

export default function ScoutPage() {
  return (
    <main className="wrap" id="main">
      <TopBar />
      <p className="kicker mono"><span className="live-dot" />live scout</p>
      <h1 className="demo-h">Hype vs reality</h1>
      <p className="lede">Pumping Solana tokens, with what a $1,000 sale really returns.</p>
      <Scout />
      <Attribution />
    </main>
  );
}
