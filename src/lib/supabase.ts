import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL =
  import.meta.env?.VITE_SUPABASE_URL || 'https://uivzwppitjuqvxluqslp.supabase.co';
export const SUPABASE_ANON_KEY =
  import.meta.env?.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_1VInG6glpbo4nwe1kjDLpA_MBMRSYRo';

export type SupportedOAuthProvider = 'google' | 'github';

export interface SupabaseAuthProviderStatus {
  email: boolean;
  google: boolean;
  github: boolean;
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export async function fetchEnabledAuthProviders(): Promise<SupabaseAuthProviderStatus | null> {
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: SUPABASE_ANON_KEY },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      external?: { email?: boolean; google?: boolean; github?: boolean };
    };
    return {
      email: Boolean(json.external?.email ?? true),
      google: Boolean(json.external?.google),
      github: Boolean(json.external?.github),
    };
  } catch {
    return null;
  }
}

export function extractErrorMessage(err: unknown): string {
  if (typeof err === 'string') return err;
  if (err instanceof Error) return err.message;
  if (err && typeof err === 'object' && 'message' in err && typeof err.message === 'string') {
    return err.message;
  }
  return '';
}

export function extractErrorCode(err: unknown): string {
  if (err && typeof err === 'object' && 'code' in err && typeof err.code === 'string') {
    return err.code;
  }
  return '';
}

export function humanizeSyncError(err: unknown): string {
  const code = extractErrorCode(err);
  const raw = extractErrorMessage(err);
  const lower = raw.toLowerCase();

  if (code === 'PGRST205' || lower.includes('schema cache')) {
    return 'Supabase tables missing (PGRST205) — run Step 2 SQL in Supabase SQL Editor.';
  }
  if (lower.includes('permission denied')) {
    return `Supabase table permissions missing (42501): ${raw} — grant SELECT/INSERT/UPDATE to authenticated in SQL Editor.`;
  }
  if (code === '42501' || lower.includes('row-level security')) {
    return 'Supabase RLS policy rejected write (42501) — verify auth.uid() policies.';
  }
  if (lower.includes('failed to fetch') || lower.includes('network')) {
    return 'Network error while syncing progress — check connection and click Retry.';
  }
  return raw ? `Sync error: ${raw}` : 'Could not sync progress to Supabase — click Retry.';
}

export function humanizeAuthError(err: unknown): string {
  const raw = extractErrorMessage(err);
  const lower = raw.toLowerCase();

  if (lower.includes('already registered') || lower.includes('user already exists')) {
    return 'That email already has an account — try logging in instead.';
  }
  if (lower.includes('invalid login credentials') || lower.includes('invalid_credentials')) {
    return 'Incorrect email or password. Please check and try again.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Verify your email first — check your inbox (or spam folder) for the Crucible confirmation link, or click Resend below.';
  }
  if (lower.includes('unsupported provider') || lower.includes('provider is not enabled')) {
    return 'This sign-in provider is not turned on in Supabase Dashboard yet (Authentication → Providers).';
  }
  if (lower.includes('access_denied')) {
    return 'Sign-in or email confirmation did not complete. Please try again.';
  }
  if (lower.includes('password should be at least') || lower.includes('weak_password')) {
    return 'Choose a password with at least 6 characters.';
  }
  if (
    lower.includes('rate limit') ||
    lower.includes('too many requests') ||
    lower.includes('over_email_send_rate_limit')
  ) {
    return 'Too many attempts or confirmation emails sent — wait a few minutes and try again.';
  }
  if (lower.includes('invalid email') || lower.includes('unable to validate email')) {
    return 'Please enter a valid email address.';
  }
  if (
    lower.includes('expired') ||
    lower.includes('otp_expired') ||
    lower.includes('token has expired') ||
    lower.includes('email link is invalid')
  ) {
    return 'This confirmation or reset link has expired or was already used. Request a fresh email link below.';
  }
  if (lower.includes('same password')) {
    return 'Choose a new password that differs from your current password.';
  }
  if (lower.includes('failed to fetch') || lower.includes('network')) {
    return 'Could not reach Supabase right now. Check your connection and try again.';
  }
  return 'Something went wrong with authentication. Please check your details and try again.';
}
