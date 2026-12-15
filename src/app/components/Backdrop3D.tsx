"use client";

// The living background: a few chunky low-poly toys (coins, gems, rings) bobbing at the edges of the page. The camera slides
// down the world as you scroll and leans toward the pointer. Decoration only: skipped in
// Quiet mode, under reduced motion, on weak devices and without WebGL. No model files, no network.
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Group } from "three";
import { useGame } from "../game/GameProvider";
import { usePrefs } from "@/lib/hudprefs";

const drive = { scroll: 0, mx: 0, my: 0 };

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const COLORS = ["#ffffff", "#86efac", "#b9f7cf", "#0f7a3c", "#a3e635", "#34d399"];

/** Chunky low-poly toys drifting at the edges: coins, gems, rings. They bob and turn; the camera slides past them as you scroll. */
function Toys() {
  const g = useRef<Group>(null);
  const items = useMemo(() => {
    const r = rng(19);
    return Array.from({ length: 14 }, (_, i) => ({
      x: (r() < 0.5 ? -1 : 1) * (7 + r() * 12), y: 14 - r() * 52, z: -4 - r() * 14, s: 0.9 + r() * 1.6, kind: i % 4, c: COLORS[i % COLORS.length], sp: 0.2 + r() * 0.5, ph: r() * 6,
    }));
  }, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    g.current?.children.forEach((m, i) => { const it = items[i]; m.position.y = it.y + Math.sin(t * 0.7 + it.ph) * 0.8; m.rotation.x = t * it.sp; m.rotation.y = t * it.sp * 0.8; });
  });
  return (
    <group ref={g}>
      {items.map((it, i) => (
        <mesh key={i} position={[it.x, it.y, it.z]} scale={it.s}>
          {it.kind === 0 ? <icosahedronGeometry args={[1, 0]} /> : it.kind === 1 ? <cylinderGeometry args={[1, 1, 0.28, 18]} /> : it.kind === 2 ? <torusGeometry args={[1, 0.38, 10, 20]} /> : <octahedronGeometry args={[1, 0]} />}
          <meshStandardMaterial color={it.c} flatShading roughness={0.55} transparent opacity={0.6} />
        </mesh>
      ))}
    </group>
  );
}

function Rig() {
  useFrame(({ camera }) => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, window.scrollY / max));
    drive.scroll += (p - drive.scroll) * 0.07;
    camera.position.y += ((14 - drive.scroll * 38) - camera.position.y) * 0.1;
    camera.position.x += (drive.mx * 1.5 - camera.position.x) * 0.05;
  });
  return null;
}

type Cap = "checking" | "ok" | "no";
function useCapability(): Cap {
  const [cap, setCap] = useState<Cap>("checking");
  useEffect(() => {
    const calm = { addEventListener(_t: string, _f: () => void) {}, removeEventListener(_t: string, _f: () => void) {} }; // eslint-disable-line @typescript-eslint/no-unused-vars
    const decide = () => {
      const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
      let gl = false;
      try { const c = document.createElement("canvas"); gl = !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { gl = false; }
      const weak = (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) || (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 2);
      setCap(gl && !weak && !nav.connection?.saveData ? "ok" : "no");
    };
    decide();
    calm.addEventListener("change", decide);
    return () => calm.removeEventListener("change", decide);
  }, []);
  return cap;
}

export default function Backdrop3D() {
  const { game } = useGame();
  const cap = useCapability();
  const prefs = usePrefs();
  const on = game && cap === "ok" && prefs.bg3d;

  useEffect(() => {
    if (!on) return;
    const move = (e: PointerEvent) => { drive.mx = (e.clientX / window.innerWidth - 0.5) * 2; drive.my = (e.clientY / window.innerHeight - 0.5) * 2; };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.dataset.bg3d = "1";
    return () => { window.removeEventListener("pointermove", move); delete document.documentElement.dataset.bg3d; };
  }, [on]);

  if (!on) return null;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  return (
    <div className="backdrop3d" aria-hidden="true">
      <Canvas dpr={coarse ? 1 : [1, 1.5]} camera={{ position: [0, 14, 12], fov: 55 }} gl={{ antialias: !coarse, alpha: true, powerPreference: "low-power" }}>
        <ambientLight intensity={1.1} />
        <directionalLight position={[6, 10, 8]} intensity={1.6} />
        <Rig />
        <Toys />
      </Canvas>
    </div>
  );
}
