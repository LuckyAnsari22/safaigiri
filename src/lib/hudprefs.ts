// Small, local-only display preferences for the HUD (sound, 3D background). Stored in this browser only.
import { useSyncExternalStore } from "react";

export interface Prefs { sfx: boolean; cursor: boolean; bg3d: boolean }
const KEY = "safaigiri.hud.v3";
const DEFAULTS: Prefs = { sfx: false, cursor: true, bg3d: true }; // sound is opt-in: nothing plays until you switch it on

let cache: Prefs = DEFAULTS;
let loaded = false;
const subs = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try { cache = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } catch { /* keep defaults */ }
}

export function getPrefs(): Prefs { load(); return cache; }

export function setPref<K extends keyof Prefs>(k: K, v: Prefs[K]) {
  load();
  cache = { ...cache, [k]: v };
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* private mode: keep it for this tab */ }
  subs.forEach((f) => f());
}

const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const usePrefs = () => useSyncExternalStore(subscribe, getPrefs, () => DEFAULTS);
