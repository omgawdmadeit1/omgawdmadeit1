import { NextResponse } from 'next/server';
import { appUrl, hasStripeSecret, hasSupabaseAdminConfig, hasSupabasePublicConfig } from '@/lib/env';
import { stripe } from '@/lib/stripe';
import { createSupabaseAdminClient, createSupabaseServerClient } from '@/lib/supabase/server';

export async function POST() {
  try {
    if (!hasSupabasePublicConfig() || !hasSupabaseAdminConfig() || !hasStripeSecret()) {
      return NextResponse.json(
        { error: 'Stripe billing portal is not configured. Add Supabase keys and a test-mode STRIPE_SECRET_KEY.' },
        { status: 503 }
      );
    }

    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.redirect(`${appUrl()}/login`);

    const admin = createSupabaseAdminClient();
    const { data: profile } = await admin.from('profiles').select('stripe_customer_id').eq('id', user.id).single();
    if (!profile?.stripe_customer_id) return NextResponse.redirect(`${appUrl()}/pricing`);

    const session = await stripe().billingPortal.sessions.create({
      customer: profile.stripe_customer_id,
      return_url: `${appUrl()}/grok`
    });
    return NextResponse.redirect(session.url);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Billing portal error.' }, { status: 500 });
  }
}
