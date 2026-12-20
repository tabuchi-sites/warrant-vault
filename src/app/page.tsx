import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { SetupRequired } from "@/components/setup-required";
import { AppHeader } from "@/components/app-header";
import { DashboardClient } from "@/components/dashboard/dashboard-client";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import type { Group, GroupRole, GroupWithRole, Item } from "@/types/database";

async function DashboardContent() {
  if (!isSupabaseConfigured()) {
    return <SetupRequired />;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [{ data: memberships }, { data: items }, { data: profile }] =
    await Promise.all([
      supabase
        .from("group_members")
        .select("role, group:groups(*)")
        .eq("user_id", user.id)
        .order("joined_at", { ascending: true }),
      supabase
        .from("items")
        .select("*, group:groups(id, name)")
        .order("warranty_expires_at", { ascending: true }),
      supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .maybeSingle(),
    ]);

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
      <DashboardClient
        initialItems={(items ?? []) as Item[]}
        groups={groups}
      />
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
