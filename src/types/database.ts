export type ItemCategory =
  | "electronics"
  | "appliances"
  | "vehicles"
  | "other";

export type GroupRole = "owner" | "admin" | "member";

export type WarrantyStatus = "active" | "expiring" | "expired";

export type MaintenanceStatus = "none" | "ok" | "upcoming" | "overdue";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Group {
  id: string;
  name: string;
  description: string | null;
  invite_code: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface GroupMember {
  id: string;
  group_id: string;
  user_id: string;
  role: GroupRole;
  joined_at: string;
  profile?: Profile | null;
}

export interface GroupWithRole extends Group {
  role: GroupRole;
  member_count?: number;
}

export interface Item {
  id: string;
  group_id: string;
  created_by: string | null;
  name: string;
  brand_model: string | null;
  category: ItemCategory;
  purchase_date: string; // YYYY-MM-DD
  warranty_months: number;
  warranty_expires_at: string; // YYYY-MM-DD
  price_paid: number | null;
  maintenance_interval_months: number | null;
  next_maintenance_date: string | null; // YYYY-MM-DD
  receipt_path: string | null;
  receipt_name: string | null;
  receipt_mime_type: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  group?: Pick<Group, "id" | "name"> | null;
}

export interface MaintenanceLog {
  id: string;
  item_id: string;
  performed_by: string | null;
  performed_at: string; // YYYY-MM-DD
  title: string;
  notes: string | null;
  cost: number | null;
  created_at: string;
  performer?: Pick<Profile, "id" | "full_name" | "email"> | null;
}

export const CATEGORY_LABELS: Record<ItemCategory, string> = {
  electronics: "Eletrônicos",
  appliances: "Eletrodomésticos",
  vehicles: "Veículos",
  other: "Outros",
};

export const CATEGORY_OPTIONS: { value: ItemCategory; label: string }[] = [
  { value: "electronics", label: "Eletrônicos" },
  { value: "appliances", label: "Eletrodomésticos" },
  { value: "vehicles", label: "Veículos" },
  { value: "other", label: "Outros" },
];
