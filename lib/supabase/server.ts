import { cookies } from 'next/headers';
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { hasSupabaseAdminConfig, hasSupabasePublicConfig } from '@/lib/env';

export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  if (!hasSupabasePublicConfig()) {
    throw new Error('Missing Supabase public environment variables.');
  }

  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL as string, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: CookieOptions }>) {
        cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
      }
    }
  });
}

export function createSupabaseAdminClient() {
  if (!hasSupabaseAdminConfig()) {
    throw new Error('Missing Supabase service role environment variables.');
  }

  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL as string, process.env.SUPABASE_SERVICE_ROLE_KEY as string, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}
