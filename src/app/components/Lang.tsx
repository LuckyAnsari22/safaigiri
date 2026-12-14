"use client";

import { useSyncExternalStore } from "react";

export type Lang = "en" | "hi";
const KEY = "safaigiri.lang";
const listeners = new Set<() => void>();
const read = (): Lang => (typeof localStorage !== "undefined" && localStorage.getItem(KEY) === "hi" ? "hi" : "en");

export function useLang(): [Lang, (l: Lang) => void] {
  const lang = useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; }, read, () => "en" as Lang);
  const set = (l: Lang) => { localStorage.setItem(KEY, l); listeners.forEach((f) => f()); };
  return [lang, set];
}

/** Switches verdict explanations between English and Hinglish. Numbers, warnings and rule ids do not change. */
export function LangToggle() {
  const [lang, setLang] = useLang();
  return (
    <button className="toggle" role="switch" aria-checked={lang === "hi"} onClick={() => setLang(lang === "hi" ? "en" : "hi")} title="Verdict explanations in English or Hinglish">
      <span className={lang === "en" ? "on" : ""}>English</span><span className={lang === "hi" ? "on" : ""}>Hinglish</span>
    </button>
  );
}
