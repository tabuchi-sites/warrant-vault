"use client";

import {
  Car,
  Laptop,
  Package,
  Refrigerator,
  Wrench,
} from "lucide-react";
import type {
  ItemCategory,
  MaintenanceStatus,
  WarrantyStatus,
} from "@/types/database";
import { formatRelativeDays } from "@/lib/warranty";
import { useI18n } from "@/components/i18n-provider";

export function WarrantyBadge({
  status,
  expiresAt,
  showRelative = false,
}: {
  status: WarrantyStatus;
  expiresAt?: string;
  showRelative?: boolean;
}) {
  const { t, locale } = useI18n();

  const styles: Record<WarrantyStatus, string> = {
    active:
      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300",
    expiring:
      "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300",
    expired:
      "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300",
  };

  const dots: Record<WarrantyStatus, string> = {
    active: "bg-emerald-500",
    expiring: "bg-amber-500",
    expired: "bg-rose-500",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[status]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dots[status]}`} />
      <span>{t.warranty.status[status]}</span>
      {showRelative && expiresAt && (
        <span className="opacity-75">
          · {formatRelativeDays(expiresAt, locale)}
        </span>
      )}
    </span>
  );
}

export function MaintenanceBadge({
  status,
  nextDate,
}: {
  status: MaintenanceStatus;
  nextDate: string | null;
}) {
  const { t, locale } = useI18n();

  if (status === "none" || !nextDate) return null;

  const styles: Record<Exclude<MaintenanceStatus, "none">, string> = {
    ok: "border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-300",
    upcoming:
      "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300",
    overdue:
      "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300",
  };

  const relative = formatRelativeDays(nextDate, locale);
  const label =
    status === "overdue"
      ? t.maintenance.overdue(relative)
      : t.maintenance.scheduled(relative);

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[status]}`}
    >
      <Wrench className="h-3 w-3" />
      <span>{label}</span>
    </span>
  );
}

export function CategoryIcon({
  category,
  className = "h-3.5 w-3.5",
}: {
  category: ItemCategory;
  className?: string;
}) {
  switch (category) {
    case "electronics":
      return <Laptop className={className} />;
    case "appliances":
      return <Refrigerator className={className} />;
    case "vehicles":
      return <Car className={className} />;
    default:
      return <Package className={className} />;
  }
}

export function CategoryBadge({ category }: { category: ItemCategory }) {
  const { t } = useI18n();
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
      <CategoryIcon
        category={category}
        className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400"
      />
      {t.categories[category]}
    </span>
  );
}
