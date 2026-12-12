const label = (h: number) => (h <= 0.05 ? "Easy to sell" : h <= 0.15 ? "Fine to sell" : h <= 0.4 ? "Hard to sell" : "Very hard to sell");

export function HaircutMeter({ haircut }: { haircut: number }) {
  const pos = Math.min(100, Math.max(0, haircut * 100));
  return (
    <div>
      <div className="meter" role="img" aria-label={`Haircut ${(haircut * 100).toFixed(1)} percent: ${label(haircut)}`}>
        <i style={{ left: `calc(${pos}% - 1px)` }} />
      </div>
      <p className="mono" style={{ marginTop: 6 }}><strong>{(haircut * 100).toFixed(1)}%</strong> lost · {label(haircut)}</p>
    </div>
  );
}
