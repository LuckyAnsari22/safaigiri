"use client";

import { useEffect, useRef, useState } from "react";

/** True only in Quiet mode. Reduced-motion and data-saver no longer hide these muted decorative loops (many Windows PCs report
 *  reduced motion because "animation effects" are off, which made every video look broken); a pause button is always shown instead. */
function useCalm() {
  const [calm, setCalm] = useState(false);
  useEffect(() => {
    const decide = () => setCalm(document.documentElement.dataset.mode === "quiet");
    decide();
    const mo = new MutationObserver(decide);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
    return () => mo.disconnect();
  }, []);
  return calm;
}

/**
 * An illustrative loop from /assets/video. Lazy: nothing downloads until it is near the screen, it pauses when off-screen,
 * and under reduced motion, Quiet mode or data-saver it stays a still image. Muted, never autoplays sound.
 * These are illustrations, never live data: callers must not overlay numbers as if they were measured.
 */
export function SceneVideo({ name, label, className = "", loop = true, rounded = true }: { name: string; label: string; className?: string; loop?: boolean; rounded?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const calm = useCalm();
  const pausedRef = useRef(false);
  const [near, setNear] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!box.current) return;
    const io = new IntersectionObserver(([e]) => {
      setNear(e.isIntersecting);
      const v = vid.current;
      if (!v) return;
      if (e.isIntersecting && !pausedRef.current) void v.play().catch(() => undefined); else v.pause();
    }, { rootMargin: "150px", threshold: 0.15 });
    io.observe(box.current);
    return () => io.disconnect();
  }, [calm]);

  const poster = `/assets/video/${name}.webp`;
  return (
    <div ref={box} className={`scene-video ${rounded ? "rounded" : ""} ${className}`} role="img" aria-label={label}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} alt="" width={960} height={540} loading="lazy" decoding="async" />
      {!calm && near && (
        <video ref={vid} src={`/assets/video/${name}.mp4`} poster={poster} muted loop={loop} playsInline preload="none" autoPlay aria-hidden="true" tabIndex={-1} width={1280} height={720} />
      )}
      {!calm && near && (
        <button type="button" className="sv-pause mono" aria-label={paused ? "Play illustration" : "Pause illustration"}
          onClick={() => { const v = vid.current; if (!v) return; if (v.paused) { pausedRef.current = false; setPaused(false); void v.play(); } else { pausedRef.current = true; setPaused(true); v.pause(); } }}>
          {paused ? "▶" : "❚❚"}
        </button>
      )}
    </div>
  );
}
