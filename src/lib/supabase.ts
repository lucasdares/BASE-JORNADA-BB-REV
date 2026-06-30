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
