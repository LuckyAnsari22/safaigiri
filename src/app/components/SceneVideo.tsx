"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Quiet mode only. Reduced-motion and data-saver no longer hide these muted decorative loops. */
function useQuiet() {
  const [quiet, setQuiet] = useState(false);
  useEffect(() => {
    const decide = () => setQuiet(document.documentElement.dataset.mode === "quiet");
    decide();
    const mo = new MutationObserver(decide);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
    return () => mo.disconnect();
  }, []);
  return quiet;
}

/**
 * An illustrative loop from /assets/video. It loads only when near the screen and pauses when off-screen.
 * It never relies on autoplay alone: if the browser refuses to autoplay (policy, battery saver, embedded browser, Quiet mode),
 * a big Play button appears and one click starts it. A small pause button is always available while it plays.
 * Illustrations only: callers must not overlay numbers as if they were measured.
 */
export function SceneVideo({ name, label, className = "", loop = true, rounded = true }: { name: string; label: string; className?: string; loop?: boolean; rounded?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement | null>(null);
  const quiet = useQuiet();
  const [near, setNear] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);
  const [failed, setFailed] = useState(false);
  const userPaused = useRef(false);

  const attempt = useCallback(() => {
    const v = vid.current;
    if (!v || userPaused.current) return;
    v.muted = true; v.defaultMuted = true; v.playsInline = true; // React does not reliably reflect these as attributes
    const p = v.play();
    if (p) p.then(() => setNeedsTap(false)).catch(() => setNeedsTap(true));
  }, []);

  useEffect(() => {
    if (!box.current) return;
    const io = new IntersectionObserver(([e]) => {
      setNear(e.isIntersecting);
      const v = vid.current;
      if (!v) return;
      if (e.isIntersecting) { if (!quiet) attempt(); } else v.pause();
    }, { rootMargin: "80px", threshold: 0.25 });
    io.observe(box.current);
    return () => io.disconnect();
  }, [attempt, quiet]);

  // When the element first mounts after scrolling near, start it.
  useEffect(() => { if (near && !quiet) attempt(); }, [near, quiet, attempt]);

  const toggle = () => {
    const v = vid.current;
    if (!v) return;
    if (v.paused) { userPaused.current = false; v.muted = true; void v.play().then(() => setNeedsTap(false)).catch(() => setNeedsTap(true)); }
    else { userPaused.current = true; v.pause(); }
  };

  const poster = `/assets/video/${name}.webp`;
  return (
    <div ref={box} className={`scene-video ${rounded ? "rounded" : ""} ${className}`} role="img" aria-label={label}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} alt="" width={960} height={540} loading="lazy" decoding="async" />
      {near && !failed && (
        <video
          ref={(el) => { vid.current = el; if (el) { el.muted = true; el.defaultMuted = true; } }}
          src={`/assets/video/${name}.mp4`} poster={poster} muted loop={loop} playsInline preload="metadata" autoPlay={!quiet}
          aria-hidden="true" tabIndex={-1} width={1280} height={720}
          onCanPlay={() => { if (!quiet) attempt(); }}
          onPlaying={() => { setPlaying(true); setNeedsTap(false); }}
          onPause={() => setPlaying(false)}
          onError={() => setFailed(true)}
        />
      )}
      {near && !failed && (needsTap || quiet) && !playing && (
        <button type="button" className="sv-play" aria-label="Play illustration" onClick={toggle}>▶ Play</button>
      )}
      {near && !failed && playing && (
        <button type="button" className="sv-pause mono" aria-label="Pause illustration" onClick={toggle}>❚❚</button>
      )}
    </div>
  );
}
