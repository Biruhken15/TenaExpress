/** Shared domain types for the repository layer. */

export type Role = "client" | "technician" | "admin";

export type TechnicianStatus = "pending" | "approved" | "rejected";

export interface TechnicianRow {
  id: number;
  user_id: number | null;
  full_name: string;
  email: string;
  phone: string | null;
  skill: string;
  experience_years: number | null;
  location: string | null;
  details: string | null;
  status: TechnicianStatus;
  approved_at: string | null;
  created_at: string;
}

export interface CareRequestRow {
  id: number;
  user_id: number | null;
  full_name: string;
  email: string;
  phone: string | null;
  care_type: string;
  plan_id: number | null;
  location: string | null;
  details: string | null;
  created_at: string;
}

/** Pricing model seeded in `subscription_plans` (features live in the UI). */
export interface SubscriptionPlanRow {
  id: number;
  code: string;
  name: string;
  duration_days: number;
  price: string; // NUMERIC comes back as a string from pg
  currency: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserRow {
  id: number;
  full_name: string;
  email: string;
  role: Role;
  phone: string | null;
  created_at: string;
}
