import { NextResponse } from 'next/server';
import { appUrl, hasSupabasePublicConfig } from '@/lib/env';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const next = requestUrl.searchParams.get('next') || '/grok';

  if (!hasSupabasePublicConfig()) {
    return NextResponse.redirect(`${appUrl()}/login?setup=1`);
  }

  if (code) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.exchangeCodeForSession(code);
  }

  return NextResponse.redirect(`${appUrl()}${next.startsWith('/') ? next : '/grok'}`);
}
