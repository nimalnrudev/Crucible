import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  MailCheck,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { CRUCIBLE_MOTTO, FREE_LEARNING_PROMISE } from '../../data/courses/courseStructure.ts';
import { toAppFullUrl } from '../../lib/routing.ts';
import {
  fetchEnabledAuthProviders,
  humanizeAuthError,
  supabase,
  SUPABASE_URL,
  type SupportedOAuthProvider,
} from '../../lib/supabase.ts';
import { CrucibleLogo } from '../common/ForgeArtwork.tsx';

interface AuthViewProps {
  mode: 'login' | 'signup' | 'forgot-password' | 'reset-password';
  onSwitchMode: (mode: 'login' | 'signup' | 'forgot-password' | 'reset-password') => void;
  onStartDemoPreview: () => void;
  onBackHome: () => void;
  onResetComplete?: () => void;
  initialError?: string;
  onClearAuthNotice?: () => void;
}

function GoogleMark() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.24 1.25-.96 2.31-2.04 3.02l3.3 2.56c1.92-1.77 3.04-4.38 3.04-7.48 0-.72-.06-1.41-.19-2.08H12z"
      />
      <path
        fill="#4285F4"
        d="M12 22c2.75 0 5.06-.91 6.74-2.47l-3.3-2.56c-.91.61-2.08.98-3.44.98-2.64 0-4.88-1.78-5.68-4.18H2.9v2.63C4.57 19.72 8.01 22 12 22z"
      />
      <path
        fill="#FBBC05"
        d="M6.32 13.77A5.95 5.95 0 0 1 6 12c0-.62.11-1.22.32-1.77V7.6H2.9A9.96 9.96 0 0 0 2 12c0 1.61.39 3.13 1.08 4.4l3.24-2.63z"
      />
      <path
        fill="#34A853"
        d="M12 6.05c1.5 0 2.84.52 3.9 1.53l2.92-2.92C17.05 2.99 14.75 2 12 2 8.01 2 4.57 4.28 2.9 7.6l3.42 2.63C7.12 7.83 9.36 6.05 12 6.05z"
      />
    </svg>
  );
}

function GitHubMark() {
  return (
    <svg className="w-4 h-4 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.17 1.18a11 11 0 0 1 2.89-.39c.98 0 1.97.13 2.89.39 2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.77.11 3.06.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.4-5.25 5.68.41.36.78 1.06.78 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  );
}

export function AuthView({
  mode,
  onSwitchMode,
  onStartDemoPreview,
  onBackHome,
  onResetComplete,
  initialError = '',
  onClearAuthNotice,
}: AuthViewProps) {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [oauthBusy, setOauthBusy] = useState<SupportedOAuthProvider | null>(null);
  const [resendBusy, setResendBusy] = useState(false);
  const [canResendConfirmation, setCanResendConfirmation] = useState(false);
  const [errorMsg, setErrorMsg] = useState(initialError);
  const [infoMsg, setInfoMsg] = useState('');

  useEffect(() => {
    if (initialError) {
      setErrorMsg(initialError);
    }
  }, [initialError]);

  function clearNotices() {
    setErrorMsg('');
    setInfoMsg('');
    onClearAuthNotice?.();
  }

  async function handleOAuthSignIn(provider: SupportedOAuthProvider) {
    clearNotices();
    setOauthBusy(provider);
    try {
      const enabled = await fetchEnabledAuthProviders();
      const label = provider === 'google' ? 'Google' : 'GitHub';
      if (enabled && !enabled[provider]) {
        setErrorMsg(
          `${label} Sign-In is wired in Crucible, but ${label} is not turned on in Supabase Dashboard yet. Enable it under Authentication → Providers → ${label} with callback ${SUPABASE_URL}/auth/v1/callback.`
        );
        return;
      }

      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: toAppFullUrl('/academy'),
        },
      });
      if (error) {
        setErrorMsg(humanizeAuthError(error));
      }
    } catch (err) {
      setErrorMsg(humanizeAuthError(err));
    } finally {
      setOauthBusy(null);
    }
  }

  async function handleResendConfirmation() {
    const targetEmail = email.trim();
    if (!targetEmail) {
      setErrorMsg('Enter your email address above first so we can resend your verification link.');
      return;
    }
    setResendBusy(true);
    setErrorMsg('');
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: targetEmail,
        options: {
          emailRedirectTo: toAppFullUrl('/academy'),
        },
      });
      if (error) {
        setErrorMsg(humanizeAuthError(error));
        return;
      }
      setInfoMsg(
        `Verification email resent to ${targetEmail}. Check your inbox and spam folder, and confirm Authentication → URL Configuration in Supabase allows this site URL.`
      );
    } catch (err) {
      setErrorMsg(humanizeAuthError(err));
    } finally {
      setResendBusy(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    clearNotices();
    setCanResendConfirmation(false);

    if (mode === 'signup') {
      if (displayName.trim().length < 2) {
        setErrorMsg('Please enter your display name (at least 2 characters).');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters.');
        return;
      }
      setBusy(true);
      try {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { display_name: displayName.trim() },
            emailRedirectTo: toAppFullUrl('/academy'),
          },
        });
        if (error) {
          setErrorMsg(humanizeAuthError(error));
          return;
        }
        if (data.user && !data.session) {
          setCanResendConfirmation(true);
          setInfoMsg(
            'Account created! Check your email inbox (and spam) and click the confirmation link before logging in.'
          );
        }
      } catch (err) {
        setErrorMsg(humanizeAuthError(err));
      } finally {
        setBusy(false);
      }
      return;
    }

    if (mode === 'login') {
      setBusy(true);
      try {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          const msg = humanizeAuthError(error);
          setErrorMsg(msg);
          if (msg.toLowerCase().includes('verify your email')) {
            setCanResendConfirmation(true);
          }
        }
      } catch (err) {
        setErrorMsg(humanizeAuthError(err));
      } finally {
        setBusy(false);
      }
      return;
    }

    if (mode === 'forgot-password') {
      setBusy(true);
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: toAppFullUrl('/reset-password'),
        });
        if (error) {
          setErrorMsg(humanizeAuthError(error));
          return;
        }
        setInfoMsg(
          'If an account exists for that email, a password reset link is on the way. Clicking it returns directly to Crucible.'
        );
      } catch (err) {
        setErrorMsg(humanizeAuthError(err));
      } finally {
        setBusy(false);
      }
      return;
    }

    if (mode === 'reset-password') {
      if (newPassword.length < 6) {
        setErrorMsg('New password must be at least 6 characters.');
        return;
      }
      setBusy(true);
      try {
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) {
          setErrorMsg(humanizeAuthError(error));
          return;
        }
        setInfoMsg('Your password has been updated!');
        onResetComplete?.();
      } catch (err) {
        setErrorMsg(humanizeAuthError(err));
      } finally {
        setBusy(false);
      }
    }
  }

  return (
    <div className="h-screen w-full overflow-y-auto overflow-x-hidden app-frame flex flex-col justify-between px-4 py-6 sm:px-6">
      <div className="mx-auto w-full max-w-5xl flex items-center justify-between">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#C7BDB4] hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#FF8A2B]" />
          <span>Back to Crucible</span>
        </button>
        <div className="text-xs text-[#9A9189] hidden sm:block">{CRUCIBLE_MOTTO}</div>
      </div>

      <div className="mx-auto my-8 w-full max-w-md forge-card-glow p-6 sm:p-8 space-y-5">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center gap-2">
            <CrucibleLogo className="w-8 h-8" />
            <span className="font-display text-2xl font-bold text-[#F6F1EB]">
              Crucible<span className="text-[#FF7A18]">.</span>
            </span>
          </div>
          <p className="text-xs text-[#C7BDB4] m-0">{CRUCIBLE_MOTTO}</p>
        </div>

        {(mode === 'login' || mode === 'signup') && (
          <div className="grid grid-cols-2 rounded-xl border border-white/[0.08] bg-[#0B0A09] p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                clearNotices();
                setCanResendConfirmation(false);
                onSwitchMode('login');
              }}
              className={`rounded-lg py-2 cursor-pointer transition-colors ${
                mode === 'login'
                  ? 'ember-button text-[#140B06] font-bold'
                  : 'text-[#C7BDB4] hover:text-white'
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => {
                clearNotices();
                setCanResendConfirmation(false);
                onSwitchMode('signup');
              }}
              className={`rounded-lg py-2 cursor-pointer transition-colors ${
                mode === 'signup'
                  ? 'ember-button text-[#140B06] font-bold'
                  : 'text-[#C7BDB4] hover:text-white'
              }`}
            >
              Create Free Account
            </button>
          </div>
        )}

        {(mode === 'login' || mode === 'signup') && (
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={busy || oauthBusy !== null}
                onClick={() => handleOAuthSignIn('google')}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.14] bg-[#141210] px-3.5 py-2.5 text-xs font-semibold text-[#F6F1EB] hover:border-[#FF7A18]/50 hover:bg-[#1B1714] cursor-pointer disabled:opacity-60"
              >
                <GoogleMark />
                <span>{oauthBusy === 'google' ? 'Connecting...' : 'Continue with Google'}</span>
              </button>

              <button
                type="button"
                disabled={busy || oauthBusy !== null}
                onClick={() => handleOAuthSignIn('github')}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.14] bg-[#141210] px-3.5 py-2.5 text-xs font-semibold text-[#F6F1EB] hover:border-[#FF7A18]/50 hover:bg-[#1B1714] cursor-pointer disabled:opacity-60"
              >
                <GitHubMark />
                <span>{oauthBusy === 'github' ? 'Connecting...' : 'Continue with GitHub'}</span>
              </button>
            </div>

            <div className="flex items-center gap-3 text-[11px] uppercase tracking-wider text-[#8A817A]">
              <span className="h-px flex-1 bg-white/[0.08]" />
              <span>or with email</span>
              <span className="h-px flex-1 bg-white/[0.08]" />
            </div>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-[#F59E0B]/45 bg-[#451A03]/45 px-3.5 py-2.5 text-xs text-[#FDE68A] space-y-2 leading-relaxed"
          >
            <div>{errorMsg}</div>
            {canResendConfirmation && (mode === 'login' || mode === 'signup') && (
              <button
                type="button"
                disabled={resendBusy}
                onClick={handleResendConfirmation}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#F59E0B]/40 bg-[#0B0A09]/70 px-2.5 py-1 text-[11px] font-semibold text-[#FDE68A] hover:bg-[#0B0A09] cursor-pointer disabled:opacity-60"
              >
                <MailCheck className="w-3.5 h-3.5" />
                <span>{resendBusy ? 'Sending...' : 'Resend verification email'}</span>
              </button>
            )}
          </div>
        )}

        {infoMsg && (
          <div
            role="status"
            className="rounded-xl border border-[#34D399]/35 bg-[#064E3B]/25 px-3.5 py-2.5 text-xs text-[#D1FAE5] space-y-2 leading-relaxed"
          >
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
            {canResendConfirmation && (
              <button
                type="button"
                disabled={resendBusy}
                onClick={handleResendConfirmation}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#34D399]/35 bg-[#0B0A09]/70 px-2.5 py-1 text-[11px] font-semibold text-[#A7F3D0] hover:bg-[#0B0A09] cursor-pointer disabled:opacity-60"
              >
                <MailCheck className="w-3.5 h-3.5" />
                <span>{resendBusy ? 'Sending...' : 'Resend verification email'}</span>
              </button>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'forgot-password' && (
            <div className="space-y-1">
              <h1 className="font-display text-lg font-bold text-[#F6F1EB]">Reset your password</h1>
              <p className="text-xs text-[#C7BDB4] m-0">
                Enter your email address and we will send you a password reset link.
              </p>
            </div>
          )}

          {mode === 'reset-password' && (
            <div className="space-y-1">
              <h1 className="font-display text-lg font-bold text-[#F6F1EB]">Choose a new password</h1>
              <p className="text-xs text-[#C7BDB4] m-0">
                Enter a fresh password to regain access to your Python Basics progress.
              </p>
            </div>
          )}

          {mode === 'signup' && (
            <div className="space-y-1.5">
              <label htmlFor="auth-fullname" className="block text-xs font-semibold text-[#E7DFD7]">
                Display Name
              </label>
              <input
                id="auth-fullname"
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Nimal Perera"
                className="w-full rounded-xl border border-white/[0.12] bg-[#0B0A09] px-3.5 py-2.5 text-sm text-[#F6F1EB] outline-none focus:border-[#FF7A18]"
              />
              <div className="text-[11px] text-[#9A9189]">
                Shown on your learner profile and verified certificate.
              </div>
            </div>
          )}

          {mode !== 'reset-password' && (
            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="block text-xs font-semibold text-[#E7DFD7]">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                className="w-full rounded-xl border border-white/[0.12] bg-[#0B0A09] px-3.5 py-2.5 text-sm text-[#F6F1EB] outline-none focus:border-[#FF7A18]"
              />
            </div>
          )}

          {(mode === 'login' || mode === 'signup') && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="auth-password" className="block text-xs font-semibold text-[#E7DFD7]">
                  Password
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      clearNotices();
                      setCanResendConfirmation(false);
                      onSwitchMode('forgot-password');
                    }}
                    className="text-[11px] font-medium text-[#FFB347] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="flex items-center rounded-xl border border-white/[0.12] bg-[#0B0A09] px-3.5 focus-within:border-[#FF7A18]">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
                  className="w-full py-2.5 bg-transparent text-sm text-[#F6F1EB] outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="text-[#9A9189] hover:text-white cursor-pointer pl-2"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {mode === 'reset-password' && (
            <div className="space-y-1.5">
              <label htmlFor="auth-new-password" className="block text-xs font-semibold text-[#E7DFD7]">
                New Password
              </label>
              <input
                id="auth-new-password"
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-xl border border-white/[0.12] bg-[#0B0A09] px-3.5 py-2.5 text-sm text-[#F6F1EB] outline-none focus:border-[#FF7A18]"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={busy || oauthBusy !== null}
            className="ember-button w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold cursor-pointer disabled:opacity-60"
          >
            <span>
              {busy
                ? 'Please wait...'
                : mode === 'signup'
                ? 'Start Learning Python Free'
                : mode === 'login'
                ? 'Sign In to Academy'
                : mode === 'forgot-password'
                ? 'Send Password Reset Email'
                : 'Update Password'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {(mode === 'forgot-password' || mode === 'reset-password') && (
            <button
              type="button"
              onClick={() => {
                clearNotices();
                onSwitchMode('login');
              }}
              className="w-full text-center text-xs font-semibold text-[#C7BDB4] hover:text-white cursor-pointer"
            >
              ← Back to Log In
            </button>
          )}
        </form>

        {(mode === 'login' || mode === 'signup') && (
          <div className="space-y-2 border-t border-white/[0.08] pt-4">
            <button
              type="button"
              onClick={onStartDemoPreview}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#FF7A18]/40 bg-[#1B130E] py-2.5 text-xs font-bold text-[#FFD09B] hover:bg-[#241810] cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 text-[#FF8A2B] fill-current" />
              <span>Try Demo Preview</span>
            </button>
            <div className="text-center text-[11px] text-[#9A9189]">
              Demo preview — progress is not saved until you create a free account.
            </div>
          </div>
        )}

        <div className="rounded-xl border border-white/[0.07] bg-[#100E0C] p-3 text-[11.5px] text-[#C7BDB4] flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-[#FF8A2B] shrink-0 mt-0.5" />
          <span>{FREE_LEARNING_PROMISE}</span>
        </div>
      </div>

      <div className="text-center text-[11px] text-[#8A817A] flex items-center justify-center gap-1.5">
        <Flame className="w-3.5 h-3.5 text-[#FF7A18]" />
        <span>Python Basics · Units 1–8 Free Forever</span>
      </div>
    </div>
  );
}
