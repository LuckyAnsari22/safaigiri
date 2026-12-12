"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { IDLE_SCENE, type SceneState } from "@/lib/scene";
import { applyEvent, initialState, meetTypes, emptyCounts, emptyField, type FieldType, type Achievement, type GameEvent, type GameState } from "@/lib/game";

const KEY = "safaigiri.game.v2";

interface Toast { id: number; title: string; body: string; icon: string }
interface Ctx {
  state: GameState;
  game: boolean; // true in Game mode
  award: (e: GameEvent) => void;
  meet: (types: FieldType[]) => void; // field guide: record token kinds that were really seen
  setMode: (m: GameState["mode"]) => void;
  reset: () => void;
  chapter: number; // 0-6
  setChapter: (n: number) => void;
  toasts: Toast[];
  dismiss: (id: number) => void;
  lastGain: { n: number; at: number } | null;
  scene: SceneState; // what Dusty and the jar are showing, driven by real events only
  setScene: (p: Partial<SceneState>) => void;
}

const GameCtx = createContext<Ctx | null>(null);
export const useGame = () => {
  const c = useContext(GameCtx);
  if (!c) throw new Error("useGame outside GameProvider");
  return c;
};

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(initialState);
  const [chapter, setChapterState] = useState(0);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [lastGain, setLastGain] = useState<Ctx["lastGain"]>(null);
  const [scene, setSceneState] = useState<SceneState>(IDLE_SCENE);
  const [hydrated, setHydrated] = useState(false); // never write to storage before the saved progress has been read
  const ref = useRef(state);
  const tid = useRef(0);

  useEffect(() => { ref.current = state; }, [state]);

  // Load once on the client (never during server render, to avoid a hydration mismatch).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time load from localStorage, only possible on the client
      if (raw) { const p = JSON.parse(raw); const s = { ...initialState(), ...p, counts: { ...emptyCounts(), ...p.counts }, field: { ...emptyField(), ...p.field } }; ref.current = s; setState(s); }
    } catch { /* corrupted storage: start fresh */ }
    setHydrated(true);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.mode = state.mode;
    if (hydrated) try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked: progress just is not saved */ }
  }, [state, hydrated]);

  const toast = useCallback((a: Achievement) => {
    const id = ++tid.current;
    setToasts((t) => [...t, { id, title: a.name, body: a.rule, icon: a.icon }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5000);
  }, []);

  const award = useCallback((e: GameEvent) => {
    const r = applyEvent(ref.current, e);
    ref.current = r.state;
    setState(r.state);
    if (ref.current.mode === "game") {
      if (r.gained) setLastGain({ n: r.gained, at: Date.now() });
      r.unlockedNow.forEach(toast); // quiet mode records progress silently, with no celebration
    }
  }, [toast]);

  const meet = useCallback((types: FieldType[]) => {
    const r = meetTypes(ref.current, types);
    ref.current = r.state;
    setState(r.state);
    if (ref.current.mode === "game") {
      if (r.gained) setLastGain({ n: r.gained, at: Date.now() });
      r.unlockedNow.forEach(toast);
    }
  }, [toast]);

  const value = useMemo<Ctx>(() => ({
    state, game: state.mode === "game", award, meet, chapter,
    setChapter: (n) => setChapterState(n),
    setMode: (m) => setState((s) => ({ ...s, mode: m })),
    reset: () => { try { localStorage.removeItem(KEY); } catch {} ref.current = initialState(); setState(initialState()); },
    toasts, dismiss: (id) => setToasts((t) => t.filter((x) => x.id !== id)), lastGain,
    scene, setScene: (p) => setSceneState((s) => (Object.entries(p).every(([k, v]) => s[k as keyof SceneState] === v) ? s : { ...s, ...p })),
  }), [state, award, meet, chapter, toasts, lastGain, scene]);

  return <GameCtx.Provider value={value}>{children}</GameCtx.Provider>;
}
