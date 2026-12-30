import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL =
  import.meta.env?.VITE_SUPABASE_URL || 'https://uivzwppitjuqvxluqslp.supabase.co';
const SUPABASE_ANON_KEY =
  import.meta.env?.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_1VInG6glpbo4nwe1kjDLpA_MBMRSYRo';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export function humanizeAuthError(err: unknown): string {
  const raw =
    typeof err === 'string'
      ? err
      : err instanceof Error
      ? err.message
      : typeof (err as { message?: string })?.message === 'string'
      ? (err as { message: string }).message
      : '';
  const lower = raw.toLowerCase();

  if (lower.includes('already registered') || lower.includes('user already exists')) {
    return 'That email already has an account — try logging in instead.';
  }
  if (lower.includes('invalid login credentials') || lower.includes('invalid_credentials')) {
    return 'Incorrect email or password. Please check and try again.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Check your email inbox and confirm your address before logging in.';
  }
  if (lower.includes('password should be at least') || lower.includes('weak_password')) {
    return 'Choose a password with at least 6 characters.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests') || lower.includes('over_email_send_rate_limit')) {
    return 'Too many attempts — wait a minute and try again.';
  }
  if (lower.includes('invalid email') || lower.includes('unable to validate email')) {
    return 'Please enter a valid email address.';
  }
  if (lower.includes('expired') || lower.includes('otp_expired') || lower.includes('token has expired')) {
    return 'This reset link has expired. Request a fresh password reset email.';
  }
  if (lower.includes('same password')) {
    return 'Choose a new password that differs from your current password.';
  }
  if (lower.includes('failed to fetch') || lower.includes('network')) {
    return 'Could not reach Supabase right now. Check your connection and try again.';
  }
  return 'Something went wrong with authentication. Please check your details and try again.';
}
