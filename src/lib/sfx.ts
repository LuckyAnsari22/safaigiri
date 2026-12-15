// UI blips made with the Web Audio API: no audio files. Off until the user switches sound on in the HUD.
import { getPrefs } from "./hudprefs";

export type Blip = "hover" | "click" | "toggle" | "xp" | "success" | "error";
const FREQ: Record<Blip, number> = { hover: 800, click: 1200, toggle: 1000, xp: 1300, success: 1500, error: 400 };
let ctx: AudioContext | null = null;

function tone(c: AudioContext, f: number, at: number, len: number, type: OscillatorType) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0.035, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  o.connect(g); g.connect(c.destination);
  o.start(at); o.stop(at + len + 0.02);
}

export function sfx(kind: Blip) {
  if (typeof window === "undefined" || !getPrefs().sfx) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    const t = ctx.currentTime;
    tone(ctx, FREQ[kind], t, kind === "hover" ? 0.05 : 0.1, kind === "error" ? "sawtooth" : "square");
    if (kind === "success") tone(ctx, 2000, t + 0.09, 0.14, "square");
    if (kind === "xp") tone(ctx, 1700, t + 0.06, 0.08, "square");
  } catch { /* audio blocked: stay silent */ }
}
