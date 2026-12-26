export function env(name: string, fallback = '') {
  return process.env[name] || fallback;
}

export function appUrl() {
  return env('NEXT_PUBLIC_APP_URL', 'http://localhost:3000').replace(/\/$/, '');
}

function present(value: string | undefined) {
  return Boolean(value && value.trim());
}

export function hasSupabasePublicConfig() {
  return present(process.env.NEXT_PUBLIC_SUPABASE_URL) && present(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function hasSupabaseAdminConfig() {
  return hasSupabasePublicConfig() && present(process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function hasStripeSecret() {
  const key = process.env.STRIPE_SECRET_KEY?.trim() ?? '';
  return /^sk_(test|live)_[A-Za-z0-9]{8,}/.test(key);
}

export function hasStripeWebhookSecret() {
  const key = process.env.STRIPE_WEBHOOK_SECRET?.trim() ?? '';
  return key.startsWith('whsec_') && key.length > 10;
}

export function hasStripePriceId() {
  const key = process.env.STRIPE_PRO_PRICE_ID?.trim() ?? '';
  return key.startsWith('price_') && key.length > 8;
}

export function hasGrokKey() {
  const key = process.env.GROK_API_KEY?.trim() ?? '';
  return key.length > 8;
}

export function missingBillingConfig() {
  const missing: string[] = [];
  if (!hasSupabasePublicConfig()) missing.push('NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY');
  if (!hasSupabaseAdminConfig()) missing.push('SUPABASE_SERVICE_ROLE_KEY');
  if (!hasStripeSecret()) missing.push('STRIPE_SECRET_KEY');
  if (!hasStripePriceId()) missing.push('STRIPE_PRO_PRICE_ID');
  return missing;
}
