/** The hackathon rules require the exact words "Data by Coingecko API" on every screen that shows CoinGecko data. Keep it visible, linked, and near the data. */
export function Attribution({ className = "muted" }: { className?: string }) {
  return (
    <span className={className} style={{ fontSize: 12 }}>
      <a href="https://www.coingecko.com/en/api?utm_source=safaigiri&utm_medium=referral" target="_blank" rel="noreferrer">Data by Coingecko API</a>
      <span aria-hidden="true"> · </span>
      <a href="https://www.geckoterminal.com" target="_blank" rel="noreferrer">On-chain data provided by GeckoTerminal</a>
    </span>
  );
}
