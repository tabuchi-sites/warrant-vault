import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";

export default function ItemNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-500">
        <ShieldAlert className="h-6 w-6" />
      </div>
      <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
        Item não encontrado
      </h1>
      <p className="mt-1.5 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
        Este bem pode ter sido excluído ou você não faz parte do grupo ao qual
        ele pertence.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para o Dashboard
      </Link>
    </div>
  );
}
