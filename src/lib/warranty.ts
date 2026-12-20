import type { MaintenanceStatus, WarrantyStatus } from "@/types/database";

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

export function formatDateBR(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  const date = parseLocalDate(dateStr);
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export function formatCurrencyBRL(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function formatRelativeDays(dateStr: string): string {
  const diff = daysUntil(dateStr);
  if (diff === 0) return "Hoje";
  if (diff === 1) return "Amanhã";
  if (diff === -1) return "Ontem";
  if (diff > 1) return `Em ${diff} dias`;
  return `Há ${Math.abs(diff)} dias`;
}
