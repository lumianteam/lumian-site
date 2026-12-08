"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { dictionary, type Dict, type Lang } from "./dictionary";

type Ctx = { lang: Lang; t: Dict; setLang: (l: Lang) => void; toggle: () => void };

const LanguageContext = createContext<Ctx | null>(null);

const STORAGE_KEY = "lumian-lang"; // kept so returning visitors keep their language

export function LanguageProvider({
  children,
  lightOnlyFa = true,
  fallback = "en",
}: {
  children: React.ReactNode;
  /** the older Persian layout is light-only; the redesign supports both themes */
  lightOnlyFa?: boolean;
  /** language for visitors who haven't picked one yet */
  fallback?: Lang;
}) {
  const [lang, setLangState] = useState<Lang>(fallback);
  const [ready, setReady] = useState(false);

  // hydrate from storage on mount (avoids SSR mismatch — starts "en" both sides)
  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY) as Lang | null;
    // deliberate: storage only exists in the browser, so the saved language
    // can only be read after the first (server-matching) render
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved === "en" || saved === "fa") setLangState(saved);
    setReady(true);
  }, []);

  // reflect language on <html> for RTL + font + a11y. Waits for the stored
  // language, so a Persian visitor never sees the English layout flash by
  // (the inline script in layout.tsx keeps the page hidden until then).
  useEffect(() => {
    if (!ready) return;
    const el = document.documentElement;
    el.lang = lang;
    el.dir = lang === "fa" ? "rtl" : "ltr";
    el.dataset.lang = lang;
    // the Persian design is light-only; English goes back to the saved theme
    if (lang === "fa" && lightOnlyFa) {
      el.setAttribute("data-theme", "light");
    } else {
      const saved = window.localStorage.getItem("theme");
      el.setAttribute(
        "data-theme",
        saved === "light" || saved === "dark"
          ? saved
          : matchMedia("(prefers-color-scheme: light)").matches
            ? "light"
            : "dark",
      );
    }
    el.setAttribute("data-lang-ready", "");
  }, [lang, ready, lightOnlyFa]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    window.localStorage.setItem(STORAGE_KEY, l);
  }, []);

  const toggle = useCallback(
    () => setLang(lang === "en" ? "fa" : "en"),
    [lang, setLang],
  );

  return (
    <LanguageContext.Provider
      value={{ lang, t: dictionary[lang], setLang, toggle }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLang must be used within <LanguageProvider>");
  return ctx;
}
