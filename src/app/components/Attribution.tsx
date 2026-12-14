/** Required wording for every screen that shows CoinGecko data. */
export function Attribution({ className = "muted" }: { className?: string }) {
  return (
    <span className={className} style={{ fontSize: 12 }}>
      <a href="https://www.coingecko.com/en/api" target="_blank" rel="noreferrer">Data by Coingecko API</a>
    </span>
  );
}
