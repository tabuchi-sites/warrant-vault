"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  KeyRound,
  Loader2,
  LogOut,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { groupFormSchema } from "@/lib/validations";
import type { Group, GroupWithRole } from "@/types/database";

interface GroupsClientProps {
  initialGroups: GroupWithRole[];
  currentUserId: string;
}

const ROLE_LABELS: Record<GroupWithRole["role"], string> = {
  owner: "Proprietário",
  admin: "Administrador",
  member: "Membro",
};

export function GroupsClient({
  initialGroups,
  currentUserId,
}: GroupsClientProps) {
  const [groups, setGroups] = useState<GroupWithRole[]>(initialGroups);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);

  const [inviteCode, setInviteCode] = useState("");
  const [joining, setJoining] = useState(false);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [busyGroupId, setBusyGroupId] = useState<string | null>(null);

  async function handleCreateGroup(e: React.FormEvent) {
    e.preventDefault();

    const parsed = groupFormSchema.safeParse({
      name,
      description: description || undefined,
    });

    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Dados inválidos.");
      return;
    }

    setCreating(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.rpc("create_group_with_owner", {
        p_name: parsed.data.name,
        p_description: parsed.data.description ?? null,
      });

      if (error) throw error;

      const created = data as Group;
      setGroups((prev) => [
        ...prev,
        { ...created, role: "owner", member_count: 1 },
      ]);
      setName("");
      setDescription("");
      toast.success(`Grupo "${created.name}" criado com sucesso!`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Erro ao criar grupo.";
      toast.error(message);
    } finally {
      setCreating(false);
    }
  }

  async function handleJoinGroup(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = inviteCode.trim().toUpperCase();
    if (trimmed.length < 4) {
      toast.error("Informe um código de convite válido.");
      return;
    }

    setJoining(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.rpc("join_group_by_code", {
        p_code: trimmed,
      });

      if (error) throw error;

      const joined = data as Group;
      setGroups((prev) => {
        if (prev.some((g) => g.id === joined.id)) return prev;
        return [...prev, { ...joined, role: "member" }];
      });
      setInviteCode("");
      toast.success(`Você entrou no grupo "${joined.name}"!`);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Código de convite inválido ou expirado.";
      toast.error(message);
    } finally {
      setJoining(false);
    }
  }

  async function handleCopyCode(group: GroupWithRole) {
    try {
      await navigator.clipboard.writeText(group.invite_code);
      setCopiedId(group.id);
      toast.success("Código de convite copiado!");
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error("Não foi possível copiar o código.");
    }
  }

  async function handleLeaveOrDelete(group: GroupWithRole) {
    const isOwner = group.created_by === currentUserId;
    const message = isOwner
      ? `Excluir o grupo "${group.name}"? Todos os itens e notas fiscais desse grupo também serão removidos.`
      : `Deseja sair do grupo "${group.name}"?`;

    if (!window.confirm(message)) return;

    setBusyGroupId(group.id);
    try {
      const supabase = createClient();
      if (isOwner) {
        const { error } = await supabase
          .from("groups")
          .delete()
          .eq("id", group.id);
        if (error) throw error;
        toast.success("Grupo excluído.");
      } else {
        const { error } = await supabase
          .from("group_members")
          .delete()
          .eq("group_id", group.id)
          .eq("user_id", currentUserId);
        if (error) throw error;
        toast.success("Você saiu do grupo.");
      }

      setGroups((prev) => prev.filter((g) => g.id !== group.id));
    } catch (err) {
      const errMsg =
        err instanceof Error ? err.message : "Erro ao atualizar grupo.";
      toast.error(errMsg);
    } finally {
      setBusyGroupId(null);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Grupos & Equipes
        </h1>
        <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
          Compartilhe garantias e notas fiscais com sua casa, família ou
          escritório.
        </p>
      </div>

      {/* Create + Join cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <form
          onSubmit={handleCreateGroup}
          className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900"
        >
          <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            <Plus className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            Criar novo grupo
          </h2>
          <div className="mt-4 space-y-3">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Casa, Escritório, Apartamento"
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descrição opcional"
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
            <button
              type="submit"
              disabled={creating}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {creating && <Loader2 className="h-4 w-4 animate-spin" />}
              Criar grupo
            </button>
          </div>
        </form>

        <form
          onSubmit={handleJoinGroup}
          className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div>
            <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              <KeyRound className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              Entrar com código de convite
            </h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Peça o código de 8 caracteres para o criador do grupo e cole
              abaixo.
            </p>
            <input
              type="text"
              required
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
              placeholder="EX: A1B2C3D4"
              className="mt-4 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-sm uppercase tracking-widest text-zinc-900 outline-none focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>
          <button
            type="submit"
            disabled={joining}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {joining && <Loader2 className="h-4 w-4 animate-spin" />}
            Entrar no grupo
          </button>
        </form>
      </div>

      {/* Groups list */}
      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Seus grupos ({groups.length})
        </h2>

        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {groups.map((group) => {
            const isOwner = group.created_by === currentUserId;
            return (
              <div
                key={group.id}
                className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                        <Users className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                          {group.name}
                        </h3>
                        <span className="inline-block rounded-md bg-zinc-100 px-1.5 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                          {ROLE_LABELS[group.role]}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleLeaveOrDelete(group)}
                      disabled={busyGroupId === group.id}
                      title={isOwner ? "Excluir grupo" : "Sair do grupo"}
                      className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/10"
                    >
                      {busyGroupId === group.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : isOwner ? (
                        <Trash2 className="h-4 w-4" />
                      ) : (
                        <LogOut className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {group.description && (
                    <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
                      {group.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800">
                  <div>
                    <p className="text-[11px] text-zinc-400">
                      Código de convite
                    </p>
                    <p className="font-mono text-sm font-semibold tracking-wider text-zinc-800 dark:text-zinc-200">
                      {group.invite_code}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyCode(group)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    {copiedId === group.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copiar código
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
