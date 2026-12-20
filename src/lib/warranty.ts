import type { MaintenanceStatus, WarrantyStatus } from "@/types/database";
import { getLocaleConfig, type Locale } from "@/lib/i18n/types";
import { DICTIONARIES } from "@/lib/i18n/dictionaries";

const MS_PER_DAY = 1000 * 60 * 60 * 24;

/**
 * Parses a YYYY-MM-DD string as local midnight so timezone offsets
 * never shift dates by a day.
 */
export function parseLocalDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getTodayISO(): string {
  return toISODate(new Date());
}

export function addMonthsToISO(dateStr: string, months: number): string {
  const base = parseLocalDate(dateStr);
  const targetDay = base.getDate();
  const result = new Date(base.getFullYear(), base.getMonth() + months, 1);
  const lastDayOfTargetMonth = new Date(
    result.getFullYear(),
    result.getMonth() + 1,
    0,
  ).getDate();
  result.setDate(Math.min(targetDay, lastDayOfTargetMonth));
  return toISODate(result);
}

export function daysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = parseLocalDate(dateStr);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / MS_PER_DAY);
}

export function getWarrantyStatus(
  warrantyExpiresAt: string,
  expiringThresholdDays = 30,
): WarrantyStatus {
  const remaining = daysUntil(warrantyExpiresAt);
  if (remaining < 0) return "expired";
  if (remaining <= expiringThresholdDays) return "expiring";
  return "active";
}

export function getWarrantyProgress(
  purchaseDate: string,
  warrantyExpiresAt: string,
): number {
  const start = parseLocalDate(purchaseDate).getTime();
  const end = parseLocalDate(warrantyExpiresAt).getTime();
  const now = new Date().setHours(0, 0, 0, 0);
  if (end <= start) return 100;
  const elapsed = now - start;
  const total = end - start;
  return Math.max(0, Math.min(100, Math.round((elapsed / total) * 100)));
}

export function getMaintenanceStatus(
  nextMaintenanceDate: string | null,
  upcomingThresholdDays = 30,
): MaintenanceStatus {
  if (!nextMaintenanceDate) return "none";
  const remaining = daysUntil(nextMaintenanceDate);
  if (remaining < 0) return "overdue";
  if (remaining <= upcomingThresholdDays) return "upcoming";
  return "ok";
}

export function formatDate(
  dateStr: string | null | undefined,
  locale: Locale = "pt",
): string {
  if (!dateStr) return "—";
  const date = parseLocalDate(dateStr);
  const { intl } = getLocaleConfig(locale);
  return new Intl.DateTimeFormat(intl, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export function formatCurrency(
  value: number | null | undefined,
  locale: Locale = "pt",
): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  const { intl, currency } = getLocaleConfig(locale);
  return new Intl.NumberFormat(intl, {
    style: "currency",
    currency,
  }).format(value);
}

export function formatRelativeDays(
  dateStr: string,
  locale: Locale = "pt",
): string {
  const diff = daysUntil(dateStr);
  const rel = DICTIONARIES[locale].relative;
  if (diff === 0) return rel.today;
  if (diff === 1) return rel.tomorrow;
  if (diff === -1) return rel.yesterday;
  if (diff > 1) return rel.inDays(diff);
  return rel.daysAgo(Math.abs(diff));
}
