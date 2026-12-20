"use client";

import { Globe } from "lucide-react";
import { useI18n } from "@/components/i18n-provider";
import { SUPPORTED_LOCALES, type Locale } from "@/lib/i18n/types";

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n();

  return (
    <div className="relative inline-flex items-center">
      <Globe className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
      <select
        value={locale}
        onChange={(e) => setLocale(e.target.value as Locale)}
        aria-label={t.nav.language}
        title={t.nav.language}
        className="h-9 cursor-pointer appearance-none rounded-lg border border-zinc-200 bg-white pl-7 pr-3 text-xs font-semibold text-zinc-700 outline-none transition hover:bg-zinc-100 focus:border-emerald-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
      >
        {SUPPORTED_LOCALES.map((opt) => (
          <option key={opt.code} value={opt.code}>
            {opt.short} · {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
