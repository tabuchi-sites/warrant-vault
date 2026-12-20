"use client";

import { Database, KeyRound, ShieldCheck } from "lucide-react";
import { useI18n } from "@/components/i18n-provider";
import { LanguageSwitcher } from "@/components/language-switcher";

export function SetupRequired() {
  const { t } = useI18n();

  return (
    <div className="relative flex min-h-screen items-center justify-center p-4">
      <div className="absolute right-4 top-4">
        <LanguageSwitcher />
      </div>
      <div className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-8">
        <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          {t.setup.title}
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          {t.setup.descriptionPrefix} <strong>{t.appName}</strong>
          {t.setup.descriptionSuffix}
        </p>

        <ol className="mt-5 space-y-3 text-sm text-zinc-700 dark:text-zinc-300">
          <li className="flex gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950/60">
            <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div>
              <p className="font-medium">{t.setup.step1Title}</p>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                {t.setup.step1Body}
              </p>
            </div>
          </li>
          <li className="flex gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950/60">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div>
              <p className="font-medium">{t.setup.step2Title}</p>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                {t.setup.step2Body}
              </p>
            </div>
          </li>
        </ol>
      </div>
    </div>
  );
}
