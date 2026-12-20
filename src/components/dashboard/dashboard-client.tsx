"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Archive,
  Calendar,
  ChevronRight,
  FileText,
  Plus,
  Search,
  Users,
  Wrench,
} from "lucide-react";
import {
  CATEGORY_OPTIONS,
  type GroupWithRole,
  type Item,
  type ItemCategory,
  type WarrantyStatus,
} from "@/types/database";
import {
  formatCurrency,
  formatDate,
  getMaintenanceStatus,
  getWarrantyStatus,
} from "@/lib/warranty";
import {
  CategoryBadge,
  CategoryIcon,
  MaintenanceBadge,
  WarrantyBadge,
} from "@/components/ui/badges";
import { ItemFormModal } from "@/components/items/item-form-modal";
import { useI18n } from "@/components/i18n-provider";

interface DashboardClientProps {
  initialItems: Item[];
  groups: GroupWithRole[];
}

export function DashboardClient({
  initialItems,
  groups,
}: DashboardClientProps) {
  const { t, locale } = useI18n();
  const [items, setItems] = useState<Item[]>(initialItems);
  const [selectedGroupId, setSelectedGroupId] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<
    ItemCategory | "all"
  >("all");
  const [selectedStatus, setSelectedStatus] = useState<WarrantyStatus | "all">(
    "all",
  );
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const scopedItems = useMemo(() => {
    if (selectedGroupId === "all") return items;
    return items.filter((item) => item.group_id === selectedGroupId);
  }, [items, selectedGroupId]);

  const metrics = useMemo(() => {
    let expiringSoon = 0;
    let expired = 0;
    let upcomingMaintenance = 0;
    let overdueMaintenance = 0;
    let totalValue = 0;

    for (const item of scopedItems) {
      const wStatus = getWarrantyStatus(item.warranty_expires_at);
      if (wStatus === "expiring") expiringSoon += 1;
      if (wStatus === "expired") expired += 1;

      const mStatus = getMaintenanceStatus(item.next_maintenance_date);
      if (mStatus === "upcoming") upcomingMaintenance += 1;
      if (mStatus === "overdue") overdueMaintenance += 1;

      if (item.price_paid) totalValue += Number(item.price_paid);
    }

    return {
      total: scopedItems.length,
      totalValue,
      expiringSoon,
      expired,
      maintenanceDue: upcomingMaintenance + overdueMaintenance,
      overdueMaintenance,
    };
  }, [scopedItems]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scopedItems.filter((item) => {
      if (selectedCategory !== "all" && item.category !== selectedCategory) {
        return false;
      }
      if (
        selectedStatus !== "all" &&
        getWarrantyStatus(item.warranty_expires_at) !== selectedStatus
      ) {
        return false;
      }
      if (q) {
        const hay =
          `${item.name} ${item.brand_model ?? ""} ${item.notes ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [scopedItems, selectedCategory, selectedStatus, search]);

  function handleItemSaved(saved: Item) {
    setItems((prev) => {
      const exists = prev.some((i) => i.id === saved.id);
      if (exists) {
        return prev.map((i) => (i.id === saved.id ? saved : i));
      }
      return [saved, ...prev];
    });
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Top heading + CTA */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            {t.dashboard.title}
          </h1>
          <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
            {t.dashboard.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          disabled={groups.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Plus className="h-4 w-4" />
          {t.dashboard.newItem}
        </button>
      </div>

      {/* Group switcher */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedGroupId("all")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
            selectedGroupId === "all"
              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          }`}
        >
          {t.dashboard.allGroups}
        </button>

        {groups.map((group) => (
          <button
            key={group.id}
            type="button"
            onClick={() => setSelectedGroupId(group.id)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
              selectedGroupId === group.id
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            }`}
          >
            <Users className="h-3 w-3 opacity-70" />
            {group.name}
          </button>
        ))}

        <Link
          href="/groups"
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium text-emerald-600 transition hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-500/10"
        >
          {t.dashboard.manageGroups}
        </Link>
      </div>

      {/* Summary Cards */}
      <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {t.dashboard.totalItemsCard}
            </span>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Archive className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            {metrics.total}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {t.dashboard.registeredValue}{" "}
            <span className="font-medium text-zinc-700 dark:text-zinc-300">
              {formatCurrency(metrics.totalValue, locale)}
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {t.dashboard.expiringCard}
            </span>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            {metrics.expiringSoon}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {metrics.expired > 0
              ? t.dashboard.expiredCount(metrics.expired)
              : t.dashboard.noExpired}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {t.dashboard.maintenanceCard}
            </span>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <Wrench className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            {metrics.maintenanceDue}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {metrics.overdueMaintenance > 0 ? (
              <span className="font-medium text-rose-600 dark:text-rose-400">
                {t.dashboard.overdueCount(metrics.overdueMaintenance)}
              </span>
            ) : (
              t.dashboard.next30Days
            )}
          </p>
        </div>
      </section>

      {/* Filters & Search */}
      <section className="mt-6 flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.dashboard.searchPlaceholder}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-sm text-zinc-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          <select
            value={selectedStatus}
            onChange={(e) =>
              setSelectedStatus(e.target.value as WarrantyStatus | "all")
            }
            aria-label={t.dashboard.allStatuses}
            className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-700 outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
          >
            <option value="all">{t.dashboard.allStatuses}</option>
            <option value="active">{t.dashboard.statusActive}</option>
            <option value="expiring">{t.dashboard.statusExpiring}</option>
            <option value="expired">{t.dashboard.statusExpired}</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              selectedCategory === "all"
                ? "bg-emerald-600 text-white"
                : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
            }`}
          >
            {t.dashboard.allCategories}
          </button>
          {CATEGORY_OPTIONS.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setSelectedCategory(cat.value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                selectedCategory === cat.value
                  ? "bg-emerald-600 text-white"
                  : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
              }`}
            >
              {t.categories[cat.value]}
            </button>
          ))}
        </div>
      </section>

      {/* Items Grid */}
      <section className="mt-6">
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-14 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
              <Archive className="h-6 w-6" />
            </div>
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
              {items.length === 0
                ? t.dashboard.emptyVaultTitle
                : t.dashboard.emptyFilterTitle}
            </h3>
            <p className="mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
              {items.length === 0
                ? t.dashboard.emptyVaultDesc
                : t.dashboard.emptyFilterDesc}
            </p>
            {items.length === 0 && groups.length > 0 && (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                <Plus className="h-4 w-4" />
                {t.dashboard.registerFirstItem}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => {
              const wStatus = getWarrantyStatus(item.warranty_expires_at);
              const mStatus = getMaintenanceStatus(item.next_maintenance_date);

              return (
                <Link
                  key={item.id}
                  href={`/items/${item.id}`}
                  className="group flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-emerald-500/50 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-500/40"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-700 transition group-hover:bg-emerald-500/10 group-hover:text-emerald-600 dark:bg-zinc-800 dark:text-zinc-300 dark:group-hover:text-emerald-400">
                        <CategoryIcon
                          category={item.category}
                          className="h-5 w-5"
                        />
                      </span>
                      <WarrantyBadge status={wStatus} />
                    </div>

                    <h3 className="mt-3.5 line-clamp-1 text-base font-semibold text-zinc-900 group-hover:text-emerald-600 dark:text-zinc-50 dark:group-hover:text-emerald-400">
                      {item.name}
                    </h3>
                    <p className="mt-0.5 line-clamp-1 text-xs text-zinc-500 dark:text-zinc-400">
                      {item.brand_model || t.dashboard.noBrandModel}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <CategoryBadge category={item.category} />
                      {item.group?.name && selectedGroupId === "all" && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                          <Users className="h-3 w-3" />
                          {item.group.name}
                        </span>
                      )}
                    </div>

                    {mStatus !== "none" && (
                      <div className="mt-2.5">
                        <MaintenanceBadge
                          status={mStatus}
                          nextDate={item.next_maintenance_date}
                        />
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {t.dashboard.untilDate(
                        formatDate(item.warranty_expires_at, locale),
                      )}
                    </span>

                    <div className="flex items-center gap-2">
                      {item.receipt_path && (
                        <span
                          title={t.dashboard.receiptAttachedTitle}
                          className="inline-flex items-center text-emerald-600 dark:text-emerald-400"
                        >
                          <FileText className="h-3.5 w-3.5" />
                        </span>
                      )}
                      {item.price_paid !== null && (
                        <span className="font-medium text-zinc-700 dark:text-zinc-300">
                          {formatCurrency(item.price_paid, locale)}
                        </span>
                      )}
                      <ChevronRight className="h-4 w-4 text-zinc-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-600" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <ItemFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        groups={groups}
        defaultGroupId={
          selectedGroupId !== "all" ? selectedGroupId : groups[0]?.id
        }
        onSaved={handleItemSaved}
      />
    </main>
  );
}
