import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { SetupRequired } from "@/components/setup-required";
import { AppHeader } from "@/components/app-header";
import { ItemDetailClient } from "@/components/items/item-detail-client";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import type {
  Group,
  GroupRole,
  GroupWithRole,
  Item,
  MaintenanceLog,
} from "@/types/database";

interface ItemDetailPageProps {
  params: Promise<{ id: string }>;
}

async function ItemDetailContent({ params }: ItemDetailPageProps) {
  if (!isSupabaseConfigured()) {
    return <SetupRequired />;
  }

  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [
    { data: item },
    { data: logs },
    { data: memberships },
    { data: profile },
  ] = await Promise.all([
    supabase
      .from("items")
      .select("*, group:groups(id, name)")
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("maintenance_logs")
      .select("*")
      .eq("item_id", id)
      .order("performed_at", { ascending: false }),
    supabase
      .from("group_members")
      .select("role, group:groups(*)")
      .eq("user_id", user.id)
      .order("joined_at", { ascending: true }),
    supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .maybeSingle(),
  ]);

  if (!item) {
    notFound();
  }

  let receiptUrl: string | null = null;
  if (item.receipt_path) {
    const { data: signed } = await supabase.storage
      .from("receipts")
      .createSignedUrl(item.receipt_path, 60 * 60);
    receiptUrl = signed?.signedUrl ?? null;
  }

  const groups: GroupWithRole[] = (memberships ?? [])
    .map((m) => {
      const group = (Array.isArray(m.group) ? m.group[0] : m.group) as
        | Group
        | null
        | undefined;
      if (!group) return null;
      return {
        ...group,
        role: m.role as GroupRole,
      };
    })
    .filter((g): g is GroupWithRole => g !== null);

  return (
    <div className="min-h-screen">
      <AppHeader
        userEmail={user.email ?? ""}
        userName={profile?.full_name ?? user.user_metadata?.full_name}
      />
      <ItemDetailClient
        initialItem={item as Item}
        initialLogs={(logs ?? []) as MaintenanceLog[]}
        groups={groups}
        initialReceiptUrl={receiptUrl}
      />
    </div>
  );
}

export default function ItemDetailPage({ params }: ItemDetailPageProps) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ItemDetailContent params={params} />
    </Suspense>
  );
}
