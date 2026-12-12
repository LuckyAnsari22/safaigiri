import type { JarPhase } from "@/lib/scene";

/** The SOL Recovery Jar as a still illustration: the default view, and the fallback when 3D is unavailable.
 *  The coin carries a plain ring-and-dot emblem (not any brand logo). A solid coin only ever appears when `phase` is "confirmed". */
export function JarSvg({ phase = "idle", size = 200 }: { phase?: JarPhase; size?: number }) {
  const dust = phase === "discovery";
  return (
    <svg viewBox="0 0 200 220" width={size} height={size * 1.1} aria-hidden="true">
      <ellipse cx="100" cy="206" rx="52" ry="7" fill="#20201D" opacity="0.12" />
      {phase === "confirmed" && <circle cx="100" cy="132" r="62" fill="#D99C43" opacity="0.18" />}
      {/* glass body */}
      <path d="M62 62 Q54 66 52 90 L48 170 Q47 198 76 200 H124 Q153 198 152 170 L148 90 Q146 66 138 62 Z" fill="#BFE3E8" fillOpacity="0.35" stroke="#20201D" strokeWidth="3" strokeLinejoin="round" />
      <path d="M62 82 Q60 130 62 176" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.7" />
      <ellipse cx="100" cy="62" rx="38" ry="6" fill="none" stroke="#20201D" strokeWidth="3" />
      {/* lid */}
      <rect x="66" y="40" width="68" height="16" rx="4" fill="#B75B3D" stroke="#20201D" strokeWidth="3" />
      <rect x="92" y="30" width="16" height="12" rx="3" fill="#B75B3D" stroke="#20201D" strokeWidth="3" />
      {/* dust that has been found (not claimed to be worthless) */}
      {dust && [[34, 100], [168, 120], [28, 150], [172, 70], [46, 52], [160, 168]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3 + (i % 3)} fill="#C4B596" stroke="#20201D" strokeWidth="1.5" />)}
      {/* coin: ghost for a practice run, solid only when confirmed on chain */}
      {(phase === "preview" || phase === "confirmed") && (
        <g opacity={phase === "preview" ? 0.45 : 1} strokeDasharray={phase === "preview" ? "5 4" : undefined}>
          <circle cx="100" cy="150" r="30" fill={phase === "preview" ? "none" : "#D99C43"} stroke="#20201D" strokeWidth="3" />
          <circle cx="100" cy="150" r="18" fill="none" stroke="#B75B3D" strokeWidth="5" />
          <circle cx="100" cy="150" r="6" fill="#B75B3D" />
        </g>
      )}
    </svg>
  );
}
