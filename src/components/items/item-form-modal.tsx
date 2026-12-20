"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Calendar,
  FileText,
  Loader2,
  Paperclip,
  Trash2,
  Upload,
  Wrench,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { itemFormSchema } from "@/lib/validations";
import { addMonthsToISO, formatDate, getTodayISO } from "@/lib/warranty";
import {
  CATEGORY_OPTIONS,
  type GroupWithRole,
  type Item,
  type ItemCategory,
} from "@/types/database";
import { useI18n } from "@/components/i18n-provider";

interface ItemFormModalProps {
  open: boolean;
  onClose: () => void;
  groups: GroupWithRole[];
  defaultGroupId?: string;
  item?: Item | null;
  onSaved: (item: Item) => void;
}

const ACCEPTED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
const WARRANTY_PRESETS = [3, 6, 12, 24, 36];

export function ItemFormModal(props: ItemFormModalProps) {
  if (!props.open) return null;
  return <ItemFormModalContent {...props} />;
}

function ItemFormModalContent({
  onClose,
  groups,
  defaultGroupId,
  item,
  onSaved,
}: ItemFormModalProps) {
  const { t, locale, currencySymbol } = useI18n();
  const isEditing = Boolean(item);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [groupId, setGroupId] = useState(
    item?.group_id || defaultGroupId || groups[0]?.id || "",
  );
  const [name, setName] = useState(item?.name || "");
  const [brandModel, setBrandModel] = useState(item?.brand_model || "");
  const [category, setCategory] = useState<ItemCategory>(
    item?.category || "electronics",
  );
  const [purchaseDate, setPurchaseDate] = useState(
    item?.purchase_date || getTodayISO(),
  );
  const [warrantyMonths, setWarrantyMonths] = useState(
    String(item?.warranty_months ?? 12),
  );
  const [pricePaid, setPricePaid] = useState(
    item?.price_paid !== null && item?.price_paid !== undefined
      ? String(item.price_paid)
      : "",
  );
  const [maintenanceInterval, setMaintenanceInterval] = useState(
    item?.maintenance_interval_months
      ? String(item.maintenance_interval_months)
      : "",
  );
  const [notes, setNotes] = useState(item?.notes || "");
  const [file, setFile] = useState<File | null>(null);
  const [removeExistingReceipt, setRemoveExistingReceipt] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [submitting, onClose]);

  const previewWarrantyEnd = useMemo(() => {
    const months = Number.parseInt(warrantyMonths, 10);
    if (!purchaseDate || Number.isNaN(months) || months < 0) return null;
    return addMonthsToISO(purchaseDate, months);
  }, [purchaseDate, warrantyMonths]);

  const previewNextMaintenance = useMemo(() => {
    const interval = Number.parseInt(maintenanceInterval, 10);
    if (!purchaseDate || Number.isNaN(interval) || interval <= 0) return null;
    return addMonthsToISO(purchaseDate, interval);
  }, [purchaseDate, maintenanceInterval]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (!ACCEPTED_MIME_TYPES.includes(selected.type)) {
      toast.error(t.itemForm.invalidFormatToast);
      e.target.value = "";
      return;
    }

    if (selected.size > MAX_FILE_SIZE_BYTES) {
      toast.error(t.itemForm.fileTooLargeToast);
      e.target.value = "";
      return;
    }

    setFile(selected);
    setRemoveExistingReceipt(false);
  }

  function mapValidationMessage(field: string): string {
    switch (field) {
      case "group_id":
        return t.itemForm.validation.groupInvalid;
      case "name":
        return t.itemForm.validation.nameMin;
      case "purchase_date":
        return t.itemForm.validation.purchaseDateInvalid;
      case "warranty_months":
        return t.itemForm.validation.warrantyInvalid;
      case "price_paid":
        return t.itemForm.validation.priceInvalid;
      case "maintenance_interval_months":
        return t.itemForm.validation.maintenanceInvalid;
      default:
        return t.itemForm.checkFieldsToast;
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});

    const parsedPrice =
      pricePaid.trim() === "" ? null : Number(pricePaid.replace(",", "."));
    const parsedMaintenance =
      maintenanceInterval.trim() === ""
        ? null
        : Number.parseInt(maintenanceInterval, 10);
    const parsedWarranty = Number.parseInt(warrantyMonths, 10);

    const validation = itemFormSchema.safeParse({
      group_id: groupId,
      name,
      brand_model: brandModel || undefined,
      category,
      purchase_date: purchaseDate,
      warranty_months: Number.isNaN(parsedWarranty) ? -1 : parsedWarranty,
      price_paid:
        parsedPrice !== null && Number.isNaN(parsedPrice) ? -1 : parsedPrice,
      maintenance_interval_months:
        parsedMaintenance !== null && Number.isNaN(parsedMaintenance)
          ? -1
          : parsedMaintenance,
      notes: notes || undefined,
    });

    if (!validation.success) {
      const errors: Record<string, string> = {};
      for (const issue of validation.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!errors[key]) errors[key] = mapValidationMessage(key);
      }
      setFieldErrors(errors);
      toast.error(t.itemForm.checkFieldsToast);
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
      let receiptPath = item?.receipt_path ?? null;
      let receiptName = item?.receipt_name ?? null;
      let receiptMimeType = item?.receipt_mime_type ?? null;

      if (file) {
        const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
        const newPath = `${valid.group_id}/${crypto.randomUUID()}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from("receipts")
          .upload(newPath, file, {
            contentType: file.type,
            upsert: false,
          });

        if (uploadError) {
          throw new Error(
            `${t.itemForm.uploadErrorPrefix} ${uploadError.message}`,
          );
        }

        if (item?.receipt_path) {
          await supabase.storage.from("receipts").remove([item.receipt_path]);
        }

        receiptPath = newPath;
        receiptName = file.name;
        receiptMimeType = file.type;
      } else if (removeExistingReceipt && item?.receipt_path) {
        await supabase.storage.from("receipts").remove([item.receipt_path]);
        receiptPath = null;
        receiptName = null;
        receiptMimeType = null;
      }

      const warrantyExpiresAt = addMonthsToISO(
        valid.purchase_date,
        valid.warranty_months,
      );

      let nextMaintenanceDate: string | null = null;
      if (valid.maintenance_interval_months) {
        if (
          isEditing &&
          item?.next_maintenance_date &&
          item.maintenance_interval_months === valid.maintenance_interval_months &&
          item.purchase_date === valid.purchase_date
        ) {
          nextMaintenanceDate = item.next_maintenance_date;
        } else {
          nextMaintenanceDate = addMonthsToISO(
            valid.purchase_date,
            valid.maintenance_interval_months,
          );
        }
      }

      const payload = {
        group_id: valid.group_id,
        name: valid.name,
        brand_model: valid.brand_model || null,
        category: valid.category,
        purchase_date: valid.purchase_date,
        warranty_months: valid.warranty_months,
        warranty_expires_at: warrantyExpiresAt,
        price_paid: valid.price_paid ?? null,
        maintenance_interval_months: valid.maintenance_interval_months ?? null,
        next_maintenance_date: nextMaintenanceDate,
        receipt_path: receiptPath,
        receipt_name: receiptName,
        receipt_mime_type: receiptMimeType,
        notes: valid.notes || null,
      };

      let savedItem: Item;

      if (isEditing && item) {
        const { data, error } = await supabase
          .from("items")
          .update(payload)
          .eq("id", item.id)
          .select("*, group:groups(id, name)")
          .single();

        if (error) throw error;
        savedItem = data as Item;
        toast.success(t.itemForm.updatedToast);
      } else {
        const { data, error } = await supabase
          .from("items")
          .insert({ ...payload, created_by: user.id })
          .select("*, group:groups(id, name)")
          .single();

        if (error) throw error;
        savedItem = data as Item;
        toast.success(t.itemForm.createdToast);
      }

      onSaved(savedItem);
      onClose();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : t.itemForm.saveErrorToast;
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-900 sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <div>
            <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
              {isEditing ? t.itemForm.editTitle : t.itemForm.createTitle}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {t.itemForm.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label={t.common.close}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto px-5 py-4">
          <div className="space-y-4">
            {/* Group + Category */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  {t.itemForm.groupLabel}
                </label>
                <select
                  value={groupId}
                  onChange={(e) => setGroupId(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
                {fieldErrors.group_id && (
                  <p className="mt-1 text-xs text-rose-500">
                    {fieldErrors.group_id}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  {t.itemForm.categoryLabel}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ItemCategory)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  {CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {t.categories[opt.value]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Name + Brand/Model */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  {t.itemForm.nameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.itemForm.namePlaceholder}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-rose-500">
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  {t.itemForm.brandLabel}
                </label>
                <input
                  type="text"
                  value={brandModel}
                  onChange={(e) => setBrandModel(e.target.value)}
                  placeholder={t.itemForm.brandPlaceholder}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </div>
            </div>

            {/* Purchase date + Price */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  {t.itemForm.purchaseDateLabel}
                </label>
                <input
                  type="date"
                  required
                  value={purchaseDate}
                  onChange={(e) => setPurchaseDate(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
                {fieldErrors.purchase_date && (
                  <p className="mt-1 text-xs text-rose-500">
                    {fieldErrors.purchase_date}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  {t.itemForm.priceLabel(currencySymbol)}
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={pricePaid}
                  onChange={(e) => setPricePaid(e.target.value)}
                  placeholder="0.00"
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
                {fieldErrors.price_paid && (
                  <p className="mt-1 text-xs text-rose-500">
                    {fieldErrors.price_paid}
                  </p>
                )}
              </div>
            </div>

            {/* Warranty + Maintenance */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  {t.itemForm.warrantyMonthsLabel}
                </label>
                <input
                  type="number"
                  min="0"
                  max="600"
                  required
                  value={warrantyMonths}
                  onChange={(e) => setWarrantyMonths(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {WARRANTY_PRESETS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setWarrantyMonths(String(m))}
                      className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition ${
                        warrantyMonths === String(m)
                          ? "bg-emerald-600 text-white"
                          : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                      }`}
                    >
                      {m}m
                    </button>
                  ))}
                </div>
                {fieldErrors.warranty_months && (
                  <p className="mt-1 text-xs text-rose-500">
                    {fieldErrors.warranty_months}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  {t.itemForm.maintenanceIntervalLabel}
                </label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  value={maintenanceInterval}
                  onChange={(e) => setMaintenanceInterval(e.target.value)}
                  placeholder={t.itemForm.maintenancePlaceholder}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
                <p className="mt-1 text-[11px] text-zinc-400">
                  {t.itemForm.maintenanceHint}
                </p>
                {fieldErrors.maintenance_interval_months && (
                  <p className="mt-1 text-xs text-rose-500">
                    {fieldErrors.maintenance_interval_months}
                  </p>
                )}
              </div>
            </div>

            {/* Live computed dates preview */}
            {(previewWarrantyEnd || previewNextMaintenance) && (
              <div className="flex flex-wrap gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50 px-3.5 py-2.5 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-300">
                {previewWarrantyEnd && (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    {t.itemForm.warrantyUntilPreview}{" "}
                    <strong className="text-zinc-900 dark:text-zinc-100">
                      {formatDate(previewWarrantyEnd, locale)}
                    </strong>
                  </span>
                )}
                {previewNextMaintenance && (
                  <span className="inline-flex items-center gap-1.5">
                    <Wrench className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                    {t.itemForm.nextMaintenancePreview}{" "}
                    <strong className="text-zinc-900 dark:text-zinc-100">
                      {formatDate(previewNextMaintenance, locale)}
                    </strong>
                  </span>
                )}
              </div>
            )}

            {/* Receipt Upload */}
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {t.itemForm.receiptLabel}
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={handleFileChange}
                className="hidden"
              />

              {file ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2.5 text-sm dark:border-emerald-500/30 dark:bg-emerald-500/10">
                  <div className="flex min-w-0 items-center gap-2">
                    <Paperclip className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span className="truncate font-medium text-emerald-900 dark:text-emerald-200">
                      {file.name}
                    </span>
                    <span className="shrink-0 text-xs text-emerald-700/80 dark:text-emerald-300/70">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="rounded-lg p-1 text-emerald-700 hover:bg-emerald-100 dark:text-emerald-300 dark:hover:bg-emerald-500/20"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : item?.receipt_path && !removeExistingReceipt ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm dark:border-zinc-800 dark:bg-zinc-950/60">
                  <div className="flex min-w-0 items-center gap-2">
                    <FileText className="h-4 w-4 shrink-0 text-zinc-500" />
                    <span className="truncate text-zinc-700 dark:text-zinc-200">
                      {item.receipt_name || t.itemForm.receiptAttachedFallback}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-lg px-2 py-1 text-xs font-medium text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-500/10"
                    >
                      {t.itemForm.replaceReceipt}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRemoveExistingReceipt(true)}
                      className="rounded-lg p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                      title={t.itemForm.removeReceiptTitle}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-300 bg-zinc-50/70 px-4 py-4 text-sm text-zinc-600 transition hover:border-emerald-500 hover:bg-emerald-50/40 hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-950/40 dark:text-zinc-400 dark:hover:border-emerald-500 dark:hover:text-emerald-300"
                >
                  <Upload className="h-4 w-4" />
                  <span>{t.itemForm.uploadPrompt}</span>
                </button>
              )}
            </div>

            {/* Notes */}
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {t.itemForm.notesLabel}
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t.itemForm.notesPlaceholder}
                className="w-full resize-none rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEditing ? t.itemForm.saveChanges : t.itemForm.createButton}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
