"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  Pencil,
  Plus,
  Receipt,
  Trash2,
  Users,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import {
  formatCurrency,
  formatDate,
  formatRelativeDays,
  getMaintenanceStatus,
  getWarrantyProgress,
  getWarrantyStatus,
} from "@/lib/warranty";
import type { GroupWithRole, Item, MaintenanceLog } from "@/types/database";
import {
  CategoryBadge,
  MaintenanceBadge,
  WarrantyBadge,
} from "@/components/ui/badges";
import { ItemFormModal } from "@/components/items/item-form-modal";
import { MaintenanceFormModal } from "@/components/items/maintenance-form-modal";
import { useI18n } from "@/components/i18n-provider";

interface ItemDetailClientProps {
  initialItem: Item;
  initialLogs: MaintenanceLog[];
  groups: GroupWithRole[];
  initialReceiptUrl: string | null;
}

export function ItemDetailClient({
  initialItem,
  initialLogs,
  groups,
  initialReceiptUrl,
}: ItemDetailClientProps) {
  const router = useRouter();
  const { t, locale } = useI18n();
  const [item, setItem] = useState<Item>(initialItem);
  const [logs, setLogs] = useState<MaintenanceLog[]>(initialLogs);
  const [receiptUrl, setReceiptUrl] = useState<string | null>(
    initialReceiptUrl,
  );
  const [editOpen, setEditOpen] = useState(false);
  const [maintenanceOpen, setMaintenanceOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deletingLogId, setDeletingLogId] = useState<string | null>(null);

  const wStatus = getWarrantyStatus(item.warranty_expires_at);
  const wProgress = getWarrantyProgress(
    item.purchase_date,
    item.warranty_expires_at,
  );
  const mStatus = getMaintenanceStatus(item.next_maintenance_date);
  const isImageReceipt = item.receipt_mime_type?.startsWith("image/");
  const isPdfReceipt = item.receipt_mime_type === "application/pdf";

  const warrantyMonthUnit =
    item.warranty_months === 1
      ? t.common.monthSingular
      : t.common.monthPlural;
  const maintenanceMonthUnit =
    item.maintenance_interval_months === 1
      ? t.common.monthSingular
      : t.common.monthPlural;

  async function refreshReceiptUrl(path: string | null) {
    if (!path) {
      setReceiptUrl(null);
      return;
    }
    const supabase = createClient();
    const { data } = await supabase.storage
      .from("receipts")
      .createSignedUrl(path, 60 * 60);
    setReceiptUrl(data?.signedUrl ?? null);
  }

  async function handleItemUpdated(updated: Item) {
    setItem(updated);
    if (updated.receipt_path !== item.receipt_path) {
      await refreshReceiptUrl(updated.receipt_path);
    }
  }

  async function handleDeleteItem() {
    const confirmed = window.confirm(t.itemDetail.confirmDeleteItem(item.name));
    if (!confirmed) return;

    setDeleting(true);
    try {
      const supabase = createClient();

      if (item.receipt_path) {
        await supabase.storage.from("receipts").remove([item.receipt_path]);
      }

      const { error } = await supabase.from("items").delete().eq("id", item.id);
      if (error) throw error;

      toast.success(t.itemDetail.itemDeletedToast);
      router.push("/");
      router.refresh();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : t.itemDetail.deleteItemErrorToast;
      toast.error(message);
      setDeleting(false);
    }
  }

  async function handleDeleteLog(logId: string) {
    const confirmed = window.confirm(t.itemDetail.confirmDeleteLog);
    if (!confirmed) return;

    setDeletingLogId(logId);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("maintenance_logs")
        .delete()
        .eq("id", logId);

      if (error) throw error;

      setLogs((prev) => prev.filter((l) => l.id !== logId));
      toast.success(t.itemDetail.logDeletedToast);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : t.itemDetail.deleteLogErrorToast;
      toast.error(message);
    } finally {
      setDeletingLogId(null);
    }
  }

  function handleMaintenanceCreated(
    log: MaintenanceLog,
    nextMaintenanceDate: string | null,
  ) {
    setLogs((prev) =>
      [log, ...prev].sort((a, b) =>
        b.performed_at.localeCompare(a.performed_at),
      ),
    );
    setItem((prev) => ({
      ...prev,
      next_maintenance_date: nextMaintenanceDate,
    }));
  }

  const progressBarColor =
    wStatus === "active"
      ? "bg-emerald-500"
      : wStatus === "expiring"
        ? "bg-amber-500"
        : "bg-rose-500";

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Breadcrumb & actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.itemDetail.backToDashboard}
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Pencil className="h-4 w-4" />
            {t.common.edit}
          </button>

          <button
            type="button"
            onClick={handleDeleteItem}
            disabled={deleting}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-100 disabled:opacity-60 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400 dark:hover:bg-rose-500/20"
          >
            {deleting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
            {t.common.delete}
          </button>
        </div>
      </div>

      {/* Main header card */}
      <section className="mt-5 rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CategoryBadge category={item.category} />
              {item.group?.name && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                  <Users className="h-3 w-3" />
                  {item.group.name}
                </span>
              )}
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              {item.name}
            </h1>
            {item.brand_model && (
              <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
                {item.brand_model}
              </p>
            )}
          </div>

          <WarrantyBadge
            status={wStatus}
            expiresAt={item.warranty_expires_at}
            showRelative
          />
        </div>

        {/* Warranty progress bar */}
        <div className="mt-6">
          <div className="mb-1.5 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>
              {t.itemDetail.purchaseLabel}{" "}
              {formatDate(item.purchase_date, locale)}
            </span>
            <span>
              {t.itemDetail.warrantyDurationUntil(
                item.warranty_months,
                warrantyMonthUnit,
              )}{" "}
              <strong className="text-zinc-800 dark:text-zinc-200">
                {formatDate(item.warranty_expires_at, locale)}
              </strong>
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
            <div
              className={`h-full rounded-full transition-all ${progressBarColor}`}
              style={{ width: `${wProgress}%` }}
            />
          </div>
        </div>

        {/* Metadata grid */}
        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-zinc-100 pt-5 dark:border-zinc-800 sm:grid-cols-4">
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {t.itemDetail.pricePaid}
            </p>
            <p className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {formatCurrency(item.price_paid, locale)}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {t.itemDetail.purchaseDate}
            </p>
            <p className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {formatDate(item.purchase_date, locale)}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {t.itemDetail.preventiveMaintenance}
            </p>
            <p className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {item.maintenance_interval_months
                ? t.itemDetail.everyInterval(
                    item.maintenance_interval_months,
                    maintenanceMonthUnit,
                  )
                : t.itemDetail.notConfigured}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {t.itemDetail.nextMaintenance}
            </p>
            <p className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {item.next_maintenance_date
                ? formatDate(item.next_maintenance_date, locale)
                : "—"}
            </p>
          </div>
        </div>

        {item.notes && (
          <div className="mt-5 rounded-xl bg-zinc-50 p-3.5 text-sm text-zinc-700 dark:bg-zinc-950/60 dark:text-zinc-300">
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-zinc-400">
              {t.itemDetail.notesHeading}
            </p>
            <p className="whitespace-pre-line">{item.notes}</p>
          </div>
        )}
      </section>

      {/* Two-column content: Receipt + Maintenance Timeline */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Receipt Card */}
        <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-zinc-900 dark:text-zinc-50">
              <Receipt className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              {t.itemDetail.receiptHeading}
            </h2>

            {receiptUrl && (
              <div className="flex items-center gap-1.5">
                <a
                  href={receiptUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {t.common.open}
                </a>
                <a
                  href={receiptUrl}
                  download={item.receipt_name || "receipt"}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-emerald-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  {t.common.download}
                </a>
              </div>
            )}
          </div>

          <div className="mt-4">
            {!item.receipt_path || !receiptUrl ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 px-4 py-10 text-center dark:border-zinc-800">
                <FileText className="h-8 w-8 text-zinc-400" />
                <p className="mt-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  {t.itemDetail.noReceiptTitle}
                </p>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  {t.itemDetail.noReceiptHint}
                </p>
              </div>
            ) : isImageReceipt ? (
              <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={receiptUrl}
                  alt={item.receipt_name || t.itemDetail.receiptHeading}
                  className="max-h-96 w-full object-contain"
                />
                {item.receipt_name && (
                  <p className="truncate border-t border-zinc-200 px-3 py-2 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                    {item.receipt_name}
                  </p>
                )}
              </div>
            ) : isPdfReceipt ? (
              <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
                <iframe
                  src={receiptUrl}
                  title={item.receipt_name || t.itemDetail.receiptHeading}
                  className="h-80 w-full"
                />
                {item.receipt_name && (
                  <p className="truncate border-t border-zinc-200 px-3 py-2 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                    {item.receipt_name}
                  </p>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex min-w-0 items-center gap-2.5">
                  <FileText className="h-5 w-5 shrink-0 text-emerald-600" />
                  <span className="truncate text-sm font-medium text-zinc-800 dark:text-zinc-200">
                    {item.receipt_name || t.itemDetail.receiptFallbackName}
                  </span>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Maintenance Timeline Card */}
        <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-semibold text-zinc-900 dark:text-zinc-50">
                <Wrench className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                {t.itemDetail.timelineHeading}
              </h2>
              {mStatus !== "none" && (
                <div className="mt-1.5">
                  <MaintenanceBadge
                    status={mStatus}
                    nextDate={item.next_maintenance_date}
                  />
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMaintenanceOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
            >
              <Plus className="h-3.5 w-3.5" />
              {t.itemDetail.registerMaintenance}
            </button>
          </div>

          <div className="mt-6">
            {logs.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 px-4 py-10 text-center dark:border-zinc-800">
                <Wrench className="h-7 w-7 text-zinc-400" />
                <p className="mt-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  {t.itemDetail.noMaintenanceTitle}
                </p>
                <p className="mt-1 max-w-xs text-xs text-zinc-500 dark:text-zinc-400">
                  {t.itemDetail.noMaintenanceHint}
                </p>
              </div>
            ) : (
              <ol className="relative ml-3 space-y-5 border-l border-zinc-200 dark:border-zinc-800">
                {logs.map((log) => (
                  <li key={log.id} className="ml-5">
                    <span className="absolute -left-2 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-emerald-500 dark:border-zinc-900" />
                    <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                            {log.title}
                          </h3>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5" />
                              {formatDate(log.performed_at, locale)} (
                              {formatRelativeDays(log.performed_at, locale)})
                            </span>
                            {log.cost !== null && (
                              <span className="font-medium text-zinc-700 dark:text-zinc-300">
                                · {formatCurrency(log.cost, locale)}
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteLog(log.id)}
                          disabled={deletingLogId === log.id}
                          title={t.itemDetail.deleteLogTitle}
                          className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/10"
                        >
                          {deletingLogId === log.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>

                      {log.notes && (
                        <p className="mt-2 whitespace-pre-line text-xs text-zinc-600 dark:text-zinc-400">
                          {log.notes}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>
      </div>

      <ItemFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        groups={groups}
        item={item}
        onSaved={handleItemUpdated}
      />

      <MaintenanceFormModal
        open={maintenanceOpen}
        onClose={() => setMaintenanceOpen(false)}
        item={item}
        onCreated={handleMaintenanceCreated}
      />
    </main>
  );
}
