import { NextResponse } from 'next/server';
import { appUrl, hasStripePriceId, hasStripeSecret, hasSupabaseAdminConfig, hasSupabasePublicConfig } from '@/lib/env';
import { stripe } from '@/lib/stripe';
import { createSupabaseAdminClient, createSupabaseServerClient } from '@/lib/supabase/server';

export async function POST() {
  try {
    if (!hasSupabasePublicConfig() || !hasSupabaseAdminConfig() || !hasStripeSecret() || !hasStripePriceId()) {
      return NextResponse.json(
        { error: 'Stripe checkout is not configured. Add Supabase keys, a test-mode STRIPE_SECRET_KEY, and STRIPE_PRO_PRICE_ID.' },
        { status: 503 }
      );
    }

    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.redirect(`${appUrl()}/login`);

    const admin = createSupabaseAdminClient();
    const { data: profile } = await admin.from('profiles').select('stripe_customer_id,email').eq('id', user.id).single();
    let customerId = profile?.stripe_customer_id;

    if (!customerId) {
      const customer = await stripe().customers.create({ email: user.email || profile?.email || undefined, metadata: { user_id: user.id } });
      customerId = customer.id;
      await admin.from('profiles').upsert({ id: user.id, email: user.email, stripe_customer_id: customerId }, { onConflict: 'id' });
    }

    const priceId = process.env.STRIPE_PRO_PRICE_ID as string;
    const price = await stripe().prices.retrieve(priceId);
    const lineItem = price.recurring?.usage_type === 'metered'
      ? { price: priceId }
      : { price: priceId, quantity: 1 };

    const session = await stripe().checkout.sessions.create({
      mode: 'subscription',
      customer: customerId,
      line_items: [lineItem],
      success_url: `${appUrl()}/grok?checkout=success`,
      cancel_url: `${appUrl()}/pricing?checkout=cancelled`,
      metadata: { user_id: user.id }
    });

    return NextResponse.redirect(session.url || `${appUrl()}/pricing`);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Checkout error.' }, { status: 500 });
  }
}
