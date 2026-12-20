"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { DICTIONARIES, type Dictionary } from "@/lib/i18n/dictionaries";
import { getLocaleConfig, type Locale } from "@/lib/i18n/types";

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Dictionary;
  currencySymbol: string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

const STORAGE_KEY = "warranty-vault-locale";

function isValidLocale(val: string | null): val is Locale {
  return val === "pt" || val === "en" || val === "es";
}

function detectInitialLocale(): Locale {
  if (typeof window === "undefined") return "pt";
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (isValidLocale(stored)) return stored;

  const navLang = (window.navigator.language || "pt").toLowerCase();
  if (navLang.startsWith("en")) return "en";
  if (navLang.startsWith("es")) return "es";
  return "pt";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(detectInitialLocale);

  useEffect(() => {
    const config = getLocaleConfig(locale);
    document.documentElement.lang = config.intl;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
  }, []);

  const t = DICTIONARIES[locale];
  const { currencySymbol } = getLocaleConfig(locale);

  return (
    <I18nContext.Provider value={{ locale, setLocale, t, currencySymbol }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return ctx;
}
