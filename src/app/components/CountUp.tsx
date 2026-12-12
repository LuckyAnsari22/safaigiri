"use client";
import { useEffect, useState } from "react";

/** Counts up to a SOL amount once. With reduced motion the final number shows immediately. */
export function CountUp({ value, decimals = 5, instant = false }: { value: number; decimals?: number; instant?: boolean }) {
  const [v, setV] = useState(value);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reduced motion: show the final value at once
    if (instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setV(value); return; }
    let raf = 0; const t0 = performance.now();
    const tick = (t: number) => { const f = Math.min(1, (t - t0) / 800); setV(value * (1 - Math.pow(1 - f, 3))); if (f < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, instant]);
  return <span aria-label={`${value.toFixed(decimals)} SOL`}>{v.toFixed(decimals)}</span>;
}
