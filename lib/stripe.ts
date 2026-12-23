import Stripe from 'stripe';
import { hasStripeSecret } from '@/lib/env';

let stripeClient: Stripe | null = null;

export function stripe() {
  if (!hasStripeSecret()) {
    throw new Error('Stripe is not configured. Set a test-mode STRIPE_SECRET_KEY.');
  }
  stripeClient ??= new Stripe(process.env.STRIPE_SECRET_KEY as string, {
    appInfo: { name: 'Grok SaaS Billing Starter' }
  });
  return stripeClient;
}

export const meterEventName = process.env.STRIPE_METER_EVENT_NAME || 'ai_tokens_used';
