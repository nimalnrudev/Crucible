import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, Flame, Play, ShieldCheck } from 'lucide-react';
import { CRUCIBLE_MOTTO, FREE_LEARNING_PROMISE } from '../../data/courses/courseStructure.ts';
import { toAppFullUrl } from '../../lib/routing.ts';
import { humanizeAuthError, supabase } from '../../lib/supabase.ts';
import { CrucibleLogo } from '../common/ForgeArtwork.tsx';

interface AuthViewProps {
  mode: 'login' | 'signup' | 'forgot-password' | 'reset-password';
  onSwitchMode: (mode: 'login' | 'signup' | 'forgot-password' | 'reset-password') => void;
  onStartDemoPreview: () => void;
  onBackHome: () => void;
  onResetComplete?: () => void;
}

export function AuthView({
  mode,
  onSwitchMode,
  onStartDemoPreview,
  onBackHome,
  onResetComplete,
}: AuthViewProps) {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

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
          setInfoMsg(
            'Account created! Check your email inbox and click the confirmation link before logging in.'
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
          setErrorMsg(humanizeAuthError(error));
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
                setErrorMsg('');
                setInfoMsg('');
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
                setErrorMsg('');
                setInfoMsg('');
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

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-[#F59E0B]/45 bg-[#451A03]/45 px-3.5 py-2.5 text-xs text-[#FDE68A] leading-relaxed"
          >
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div
            role="status"
            className="rounded-xl border border-[#34D399]/35 bg-[#064E3B]/25 px-3.5 py-2.5 text-xs text-[#D1FAE5] flex items-start gap-2 leading-relaxed"
          >
            <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
            <span>{infoMsg}</span>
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
                      setErrorMsg('');
                      setInfoMsg('');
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
            disabled={busy}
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
                setErrorMsg('');
                setInfoMsg('');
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
