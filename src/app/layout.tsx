import type { Metadata } from "next";
import { Fraunces, IBM_Plex_Mono, Instrument_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"] });
const plexMono = IBM_Plex_Mono({ variable: "--font-plexmono", subsets: ["latin"], weight: ["400", "600"] });

export const metadata: Metadata = {
  title: "Safaigiri: what would your tokens really sell for?",
  description: "Paste a Solana wallet. See what to keep, sell, close or burn, with the evidence. Data provided by CoinGecko.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-mode="game" suppressHydrationWarning className={`${instrument.variable} ${plexMono.variable} ${fraunces.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
