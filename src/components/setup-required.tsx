import { Database, KeyRound, ShieldCheck } from "lucide-react";

export function SetupRequired() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-8">
        <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Configure o Supabase para começar
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          As variáveis de ambiente do Supabase ainda não foram definidas. Siga
          os passos abaixo para ativar o <strong>Cofre de Garantias</strong>:
        </p>

        <ol className="mt-5 space-y-3 text-sm text-zinc-700 dark:text-zinc-300">
          <li className="flex gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950/60">
            <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div>
              <p className="font-medium">1. Crie o arquivo .env.local</p>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                Copie <code className="rounded bg-zinc-200 px-1 py-0.5 dark:bg-zinc-800">.env.example</code>{" "}
                para <code className="rounded bg-zinc-200 px-1 py-0.5 dark:bg-zinc-800">.env.local</code>{" "}
                e informe <code className="rounded bg-zinc-200 px-1 py-0.5 dark:bg-zinc-800">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
                e <code className="rounded bg-zinc-200 px-1 py-0.5 dark:bg-zinc-800">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>.
              </p>
            </div>
          </li>
          <li className="flex gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950/60">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div>
              <p className="font-medium">2. Execute o schema SQL</p>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                Rode o conteúdo de{" "}
                <code className="rounded bg-zinc-200 px-1 py-0.5 dark:bg-zinc-800">supabase/schema.sql</code>{" "}
                no SQL Editor do seu projeto Supabase e reinicie o servidor.
              </p>
            </div>
          </li>
        </ol>
      </div>
    </div>
  );
}
