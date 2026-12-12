"use client";

// The SOL Recovery Jar, built from code (a lathe-turned glass body, a lid, a ring-and-dot coin, instanced dust).
// No model file is downloaded. Rendering is on demand: every animation is finite and ends in a still pose, so an idle
// jar costs no GPU time. The coin is solid only in the "confirmed" phase; a practice run shows a ghost coin.
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { DoubleSide, LatheGeometry, Object3D, Vector2, type Group, type InstancedMesh, type MeshStandardMaterial, type PointLight } from "three";
import type { JarPhase } from "@/lib/scene";

const N = 20; // dust particles
const MOUTH = 0.9;
const DURATION: Record<JarPhase, number> = { idle: 0.6, discovery: 1.2, preview: 3.0, confirmed: 4.0 };

const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

// deterministic pseudo-random so every render of the scene is identical (no Math.random)
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function Jar({ phase }: { phase: JarPhase }) {
  const invalidate = useThree((s) => s.invalidate);
  const t0 = useRef(0);
  const root = useRef<Group>(null);
  const lid = useRef<Group>(null);
  const coin = useRef<Group>(null);
  const coinMat = useRef<MeshStandardMaterial>(null);
  const emblemMat = useRef<MeshStandardMaterial>(null);
  const glow = useRef<PointLight>(null);
  const dust = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);

  const glass = useMemo(() => {
    const pts = [[0, -0.78], [0.45, -0.78], [0.62, -0.7], [0.7, -0.5], [0.72, 0], [0.7, 0.4], [0.6, 0.62], [0.42, 0.74], [0.4, 0.9]].map(([r, y]) => new Vector2(r, y));
    return new LatheGeometry(pts, 28);
  }, []);
  useEffect(() => () => glass.dispose(), [glass]);

  const seeds = useMemo(() => {
    const r = rng(7);
    return Array.from({ length: N }, () => ({
      a: r() * Math.PI * 2, rad: 1.0 + r() * 0.9, h: -0.5 + r() * 1.7, size: 0.035 + r() * 0.035, delay: r() * 0.5, spin: 0.6 + r() * 0.8,
    }));
  }, []);

  useEffect(() => { t0.current = performance.now(); invalidate(); }, [phase, invalidate]);

  useFrame(() => {
    const t = (performance.now() - t0.current) / 1000;
    const mouth = new Vector2(0, MOUTH);

    // dust
    if (dust.current) {
      seeds.forEach((p, i) => {
        let scale = 0, x = Math.cos(p.a) * p.rad, y = p.h, z = Math.sin(p.a) * p.rad * 0.6;
        if (phase === "discovery") {
          scale = ease(clamp01((t - p.delay * 0.6) / 0.5)) * p.size;
          x += Math.sin(t * 2 * p.spin + i) * 0.04 * (1 - clamp01(t / 1.2));
        } else if (phase === "preview" || phase === "confirmed") {
          const total = phase === "confirmed" ? 2.6 : 2.0;
          const e = ease(clamp01((t - p.delay) / (total - 0.5)));
          const swirl = p.a + e * 2.2;
          const rad = p.rad * (1 - e);
          x = Math.cos(swirl) * rad * 0.9; z = Math.sin(swirl) * rad * 0.5;
          y = p.h + (mouth.y - p.h) * e + Math.sin(Math.PI * e) * 0.35;
          scale = p.size * (1 - ease(clamp01((e - 0.85) / 0.15)));
        }
        dummy.position.set(x, y, z);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        dust.current!.setMatrixAt(i, dummy.matrix);
      });
      dust.current.instanceMatrix.needsUpdate = true;
    }

    // lid lifts while dust flows in, then closes
    if (lid.current) {
      const open = phase === "preview" || phase === "confirmed";
      const end = phase === "confirmed" ? 2.9 : 2.4;
      const lift = open ? ease(clamp01(t / 0.5)) * (1 - ease(clamp01((t - end) / 0.5))) : 0;
      lid.current.position.y = 1.0 + lift * 0.55;
      lid.current.rotation.z = lift * 0.25;
    }

    // coin: ghost on practice run, solid + glowing only when confirmed
    const cm = coinMat.current, em = emblemMat.current;
    if (coin.current && cm && em) {
      if (phase === "confirmed") {
        const e = ease(clamp01((t - 1.6) / 0.9));
        coin.current.visible = e > 0;
        coin.current.scale.setScalar(0.3 + 0.7 * e);
        coin.current.position.y = -0.5 + 0.35 * e;
        cm.opacity = 1; cm.transparent = false;
        cm.emissiveIntensity = 0.15 + 0.7 * e + 0.4 * Math.max(0, Math.sin(clamp01((t - 2.3) / 1.6) * Math.PI)); // one soft pulse, then settles
        em.opacity = 1;
      } else if (phase === "preview") {
        const e = ease(clamp01((t - 1.5) / 0.9));
        coin.current.visible = e > 0;
        coin.current.scale.setScalar(0.3 + 0.7 * e);
        coin.current.position.y = -0.5 + 0.35 * e;
        cm.transparent = true; cm.opacity = 0.28 * e; cm.emissiveIntensity = 0;
        em.transparent = true; em.opacity = 0.35 * e;
      } else coin.current.visible = false;
    }
    if (glow.current) glow.current.intensity = phase === "confirmed" ? 0.4 + 1.6 * ease(clamp01((t - 1.6) / 1.2)) * (t < 3.9 ? 1 : 0.55) : phase === "preview" ? 0.25 : 0.12;

    // a brief, gentle turn at the start of a recovery, then still
    if (root.current) root.current.rotation.y = phase === "confirmed" ? Math.sin(clamp01(t / 4) * Math.PI) * 0.35 : 0;

    if (t < DURATION[phase]) invalidate();
  });

  return (
    <group ref={root} position={[0, -0.05, 0]}>
      <mesh geometry={glass}>
        <meshStandardMaterial color="#BFE3E8" transparent opacity={0.3} roughness={0.08} side={DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, MOUTH, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.41, 0.025, 8, 28]} /><meshStandardMaterial color="#8fb8bf" /></mesh>
      <group ref={lid} position={[0, 1.0, 0]}>
        <mesh><cylinderGeometry args={[0.47, 0.47, 0.16, 28]} /><meshStandardMaterial color="#B75B3D" roughness={0.6} /></mesh>
        <mesh position={[0, 0.14, 0]}><cylinderGeometry args={[0.1, 0.12, 0.12, 16]} /><meshStandardMaterial color="#B75B3D" roughness={0.6} /></mesh>
      </group>
      <group ref={coin} position={[0, -0.15, 0]} visible={false}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.38, 0.38, 0.07, 32]} />
          <meshStandardMaterial ref={coinMat} color="#D99C43" emissive="#D99C43" emissiveIntensity={0} roughness={0.35} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.045]}><torusGeometry args={[0.22, 0.032, 8, 32]} /><meshStandardMaterial ref={emblemMat} color="#B75B3D" /></mesh>
        <mesh position={[0, 0, 0.045]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.075, 0.075, 0.03, 16]} /><meshStandardMaterial color="#B75B3D" /></mesh>
      </group>
      <pointLight ref={glow} position={[0, -0.1, 0.3]} color="#D99C43" intensity={0.12} distance={3} />
      <instancedMesh ref={dust} args={[undefined, undefined, N]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshStandardMaterial color="#C4B596" roughness={1} />
      </instancedMesh>
      <mesh position={[0, -0.82, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.55, 1]}>
        <circleGeometry args={[0.95, 32]} /><meshBasicMaterial color="#20201D" transparent opacity={0.1} />
      </mesh>
    </group>
  );
}

export default function RecoveryJar3D({ phase, dpr, onFail }: { phase: JarPhase; dpr: number; onFail: () => void }) {
  return (
    <Canvas
      frameloop="demand" dpr={dpr} camera={{ position: [0, 0.25, 4.7], fov: 32 }}
      gl={{ antialias: dpr > 1, powerPreference: "low-power", alpha: true }}
      onCreated={({ gl }) => { gl.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); onFail(); }); }}
      aria-hidden
    >
      <ambientLight intensity={1.0} />
      <directionalLight position={[2, 3, 3]} intensity={1.2} />
      <Jar phase={phase} />
    </Canvas>
  );
}
