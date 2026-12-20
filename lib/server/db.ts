import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseConfig } from "./config";

let client: SupabaseClient | null = null;

/** Privileged server-only client (service role). Never import this from a client component. */
export function db(): SupabaseClient {
  if (!client) {
    const { url, serviceRoleKey } = supabaseConfig();
    client = createClient(url, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
  }
  return client;
}
