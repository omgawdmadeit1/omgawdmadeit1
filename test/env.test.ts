import { afterEach, describe, expect, it } from 'vitest';
import {
  hasGrokKey,
  hasStripePriceId,
  hasStripeSecret,
  hasStripeWebhookSecret,
  hasSupabasePublicConfig
} from '../lib/env';

const ORIGINAL = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL };
});

describe('web env helpers', () => {
  it('treats empty supabase values as unconfigured', () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    expect(hasSupabasePublicConfig()).toBe(false);
  });

  it('rejects incomplete Stripe and Grok placeholders', () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_';
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_';
    process.env.STRIPE_PRO_PRICE_ID = 'price_';
    process.env.GROK_API_KEY = 'xai-';
    expect(hasStripeSecret()).toBe(false);
    expect(hasStripeWebhookSecret()).toBe(false);
    expect(hasStripePriceId()).toBe(false);
    expect(hasGrokKey()).toBe(false);
  });

  it('accepts complete test-mode placeholders', () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_12345678';
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_123456';
    process.env.STRIPE_PRO_PRICE_ID = 'price_12345';
    process.env.GROK_API_KEY = 'xai-demo-key';
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon-key';
    expect(hasStripeSecret()).toBe(true);
    expect(hasStripeWebhookSecret()).toBe(true);
    expect(hasStripePriceId()).toBe(true);
    expect(hasGrokKey()).toBe(true);
    expect(hasSupabasePublicConfig()).toBe(true);
  });
});
