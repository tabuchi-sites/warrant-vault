"use client";

import { useMemo, useState } from "react";
import { Calendar, Loader2, Wrench, X } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { maintenanceFormSchema } from "@/lib/validations";
import { addMonthsToISO, formatDate, getTodayISO } from "@/lib/warranty";
import type { Item, MaintenanceLog } from "@/types/database";
import { useI18n } from "@/components/i18n-provider";

interface MaintenanceFormModalProps {
  open: boolean;
  onClose: () => void;
  item: Item;
  onCreated: (log: MaintenanceLog, nextMaintenanceDate: string | null) => void;
}

export function MaintenanceFormModal(props: MaintenanceFormModalProps) {
  if (!props.open) return null;
  return <MaintenanceFormModalContent {...props} />;
}

function MaintenanceFormModalContent({
  onClose,
  item,
  onCreated,
}: MaintenanceFormModalProps) {
  const { t, locale, currencySymbol } = useI18n();
  const [performedAt, setPerformedAt] = useState(getTodayISO());
  const [title, setTitle] = useState("");
  const [cost, setCost] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const recalculatedNextDate = useMemo(() => {
    if (!item.maintenance_interval_months || !performedAt) return null;
    return addMonthsToISO(performedAt, item.maintenance_interval_months);
  }, [item.maintenance_interval_months, performedAt]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const parsedCost =
      cost.trim() === "" ? null : Number(cost.replace(",", "."));

    const validation = maintenanceFormSchema.safeParse({
      performed_at: performedAt,
      title,
      notes: notes || undefined,
      cost: parsedCost !== null && Number.isNaN(parsedCost) ? -1 : parsedCost,
    });

    if (!validation.success) {
      toast.error(t.maintenanceForm.invalidDataToast);
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error(t.common.sessionExpired);
      }

      const valid = validation.data;

      const { data: logData, error: logError } = await supabase
        .from("maintenance_logs")
        .insert({
          item_id: item.id,
          performed_by: user.id,
          performed_at: valid.performed_at,
          title: valid.title,
          notes: valid.notes || null,
          cost: valid.cost ?? null,
        })
        .select("*")
        .single();

      if (logError) throw logError;

      let nextDate = item.next_maintenance_date;

      if (item.maintenance_interval_months) {
        nextDate = addMonthsToISO(
          valid.performed_at,
          item.maintenance_interval_months,
        );
        const { error: updateError } = await supabase
          .from("items")
          .update({ next_maintenance_date: nextDate })
          .eq("id", item.id);

        if (updateError) throw updateError;
      }

      toast.success(
        nextDate
          ? t.maintenanceForm.savedWithNextToast(formatDate(nextDate, locale))
          : t.maintenanceForm.savedToast,
      );
      onCreated(logData as MaintenanceLog, nextDate);
      onClose();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : t.maintenanceForm.saveErrorToast;
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  const monthUnit =
    item.maintenance_interval_months === 1
      ? t.common.monthSingular
      : t.common.monthPlural;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="w-full max-w-md overflow-hidden rounded-t-2xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-900 sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <Wrench className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                {t.maintenanceForm.title}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {item.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label={t.common.close}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              {t.maintenanceForm.descriptionLabel}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.maintenanceForm.descriptionPlaceholder}
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {t.maintenanceForm.performedAtLabel}
              </label>
              <input
                type="date"
                required
                value={performedAt}
                onChange={(e) => setPerformedAt(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {t.maintenanceForm.costLabel(currencySymbol)}
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                placeholder={t.maintenanceForm.costPlaceholder}
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              {t.maintenanceForm.notesLabel}
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.maintenanceForm.notesPlaceholder}
              className="w-full resize-none rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          {recalculatedNextDate && item.maintenance_interval_months && (
            <div className="flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2.5 text-xs text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200">
              <Calendar className="h-4 w-4 shrink-0" />
              <span>
                {t.maintenanceForm.recalculatedPreview(
                  formatDate(recalculatedNextDate, locale),
                  item.maintenance_interval_months,
                  monthUnit,
                )}
              </span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {t.maintenanceForm.saveButton}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
