import { createClient } from "@supabase/supabase-js";
import { env } from "./env";

export type Student = {
  id: string;
  player_id: string;
  auth_user_id: string | null;
  name: string | null;
  email: string;
  phone: string | null;
  status: string;
  access_status: string;
  created_at: string;
  updated_at: string;
};

export type Player = {
  id: string;
  slug: string;
  name: string;
  checkout_url: string | null;
  support_whatsapp: string | null;
  public_domain: string | null;
  active: boolean;
};

export const isSupabaseConfigured = Boolean(env.supabaseUrl && env.supabaseAnonKey);

export const supabase = createClient(
  env.supabaseUrl || "https://example.supabase.co",
  env.supabaseAnonKey || "public-anon-key-not-configured",
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  },
);
