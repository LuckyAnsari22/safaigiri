/** CoinGecko's attribution guide (brand.coingecko.com/resources/attribution-guide) lists "Powered by Coingecko API" as accepted text. Keep it visible, linked, and near the data. */
export function Attribution({ className = "muted" }: { className?: string }) {
  return (
    <span className={className} style={{ fontSize: 12 }}>
      <a href="https://www.coingecko.com/en/api?utm_source=safaigiri&utm_medium=referral" target="_blank" rel="noreferrer">Powered by Coingecko API</a>
    </span>
  );
}
