import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { hasSupabasePublicConfig } from "@/lib/env";

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (!hasSupabasePublicConfig()) return null;
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
}
