"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { Dusty } from "../brand/Brand";
import { useGame } from "../../game/GameProvider";
import { JarSvg } from "./JarSvg";
import { SceneVideo } from "../SceneVideo";

// The 3D code is a separate chunk: it is never imported by the page itself.
const RecoveryJar3D = dynamic(() => import("./RecoveryJar3D"), { ssr: false, loading: () => null });

class Boundary extends Component<{ onError: () => void; children: ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.bad ? null : this.props.children; }
}

type Cap = "checking" | "ok" | "no";

/** Decides, on the client only, whether this device should run the WebGL scene at all. */
function useCapability(): Cap {
  const [cap, setCap] = useState<Cap>("checking");
  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const decide = () => {
      const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
      let gl = false;
      try { const c = document.createElement("canvas"); gl = !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { gl = false; }
      const weak = (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) || (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 2);
      setCap(!calm.matches && gl && !weak && !nav.connection?.saveData ? "ok" : "no");
    };
    decide();
    calm.addEventListener("change", decide);
    return () => calm.removeEventListener("change", decide);
  }, []);
  return cap;
}

const SR: Record<string, string> = {
  idle: "The recovery jar is empty.",
  discovery: "Dusty found forgotten token accounts. Dust gathers near the jar. This does not mean they are worthless.",
  preview: "Practice run: dust flows into the jar as a simulation. Nothing was sent and no SOL has been recovered.",
  confirmed: "Confirmed on chain: the jar glows.",
};

/** Dusty and the SOL Recovery Jar. SVG first; the 3D jar loads once the hero is near the viewport and the page is idle. */
export function Hero() {
  const { game, scene } = useGame();
  const cap = useCapability();
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [load, setLoad] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!box.current) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "200px" });
    io.observe(box.current);
    return () => io.disconnect();
  }, [game]);

  // wait until after first paint and a moment of idle time, so 3D never competes with the page itself
  useEffect(() => {
    if (!near || cap !== "ok" || load) return;
    const t = setTimeout(() => setLoad(true), 700);
    return () => clearTimeout(t);
  }, [near, cap, load]);

  if (!game) return null; // Quiet mode: no decoration at all
  const use3d = load && cap === "ok" && !failed;
  const coarse = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
  const dpr = coarse ? 1 : Math.min(1.5, typeof window !== "undefined" ? window.devicePixelRatio : 1);

  return (
    <div ref={box} className="hero" role="group" aria-label="Dusty the dust explorer and the SOL recovery jar">
      <SceneVideo name="final-state" label="Illustration: items sit in neat slots beside a glowing jar" className="hero-bg" rounded={false} />
      <div className="hero-row">
        <Dusty state={scene.dusty} size={120} />
        <div className="hero-jar">
          {use3d ? (
            <Boundary onError={() => setFailed(true)}>
              <RecoveryJar3D phase={scene.jar} dpr={dpr} onFail={() => setFailed(true)} />
            </Boundary>
          ) : <JarSvg phase={scene.jar} size={170} />}
        </div>
      </div>
      {scene.jar === "preview" && <p className="lab-label hero-tag">SIMULATION · NOTHING WAS SENT</p>}
      {scene.jar === "confirmed" && <p className="lab-label hero-tag" style={{ color: "var(--green)", borderColor: "var(--green)" }}>CONFIRMED ON CHAIN</p>}
      <p className="sr-only" role="status">{SR[scene.jar]}</p>
    </div>
  );
}
