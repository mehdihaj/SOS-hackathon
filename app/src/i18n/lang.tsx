import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import type { Lang } from "../lib/money";
import { DICTS, type Dict } from "./dict";
import { WORLD, type WorldDict } from "./world-dict";

type LangContextValue = { lang: Lang; t: Dict; dir: "ltr" | "rtl"; toggle: () => void };

const LangContext = createContext<LangContextValue | null>(null);
const STORAGE_KEY = "ticket-merci-lang";

export function LangProvider({ children }: { children: ReactNode }) {
  // French is the server-rendered default; a saved Arabic preference is
  // applied after hydration (SSR-safe).
  const [lang, setLang] = useState<Lang>("fr");

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "ar") setLang("ar");
    } catch {
      /* storage unavailable: keep French */
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const toggle = useCallback(() => {
    setLang((prev) => {
      const next: Lang = prev === "fr" ? "ar" : "fr";
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const value = useMemo<LangContextValue>(
    () => ({ lang, t: DICTS[lang], dir: lang === "ar" ? "rtl" : "ltr", toggle }),
    [lang, toggle],
  );
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used inside <LangProvider>");
  return ctx;
}

/** Strings of the "Le Timbre" front. */
export function useWorld(): WorldDict {
  return WORLD[useLang().lang];
}
