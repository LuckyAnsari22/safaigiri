import type { Metadata } from "next";
import { Nunito, Baloo_2, Space_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

// Angular HUD display face, a plain condensed-ish text face, and a terminal mono for figures.
const body = Nunito({ variable: "--font-body", subsets: ["latin"], weight: ["500", "600", "700", "800"] });
const head = Baloo_2({ variable: "--font-head", subsets: ["latin"], weight: ["600", "700", "800"] });
const figures = Space_Mono({ variable: "--font-figures", subsets: ["latin"], weight: ["400", "700"] });

export const metadata: Metadata = {
  title: "Safaigiri: a price tag is not a buyer",
  description: "Paste a Solana wallet and see what each token would really fetch if you sold today, and which ones nobody is buying. Data by Coingecko API.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-mode="game" suppressHydrationWarning className={`${body.variable} ${figures.variable} ${head.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
