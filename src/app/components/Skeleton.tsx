export function Skeleton({ h = 16, w = "100%", mb = 8 }: { h?: number; w?: number | string; mb?: number }) {
  return <div className="skeleton" aria-hidden style={{ height: h, width: w, marginBottom: mb }} />;
}

/** Matches the Exit Check layout: title, estimate card, chart card. */
export function ExitSkeleton() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Reading pools and prices…</span>
      <Skeleton h={14} w={180} />
      <Skeleton h={36} w={120} mb={16} />
      <div className="card"><Skeleton h={18} w="70%" /><Skeleton h={14} mb={14} /><Skeleton h={40} w={200} /><Skeleton h={12} /></div>
      <div className="card"><Skeleton h={20} w="55%" /><Skeleton h={180} /></div>
    </div>
  );
}

export function ScanSkeleton() {
  return (
    <div role="status" aria-live="polite" style={{ marginTop: 24 }}>
      <span className="sr-only">Reading balances, then checking liquidity token by token…</span>
      <div className="card"><Skeleton h={14} w={100} /><Skeleton h={36} w={180} /><Skeleton h={14} w="80%" /></div>
      <div className="card"><Skeleton h={20} w={90} />{[0, 1, 2].map((i) => <Skeleton key={i} h={44} />)}</div>
    </div>
  );
}
