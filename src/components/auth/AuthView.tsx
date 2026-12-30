import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, Flame, Play, ShieldCheck } from 'lucide-react';
import { api } from '../../api/client.ts';
import { CRUCIBLE_MOTTO, FREE_LEARNING_PROMISE } from '../../data/courses/courseStructure.ts';
import type { CrucibleProfileState, OAuthProviderId } from '../../types/curriculum.ts';
import { CrucibleLogo } from '../common/ForgeArtwork.tsx';
import { SocialAuthButtons } from './SocialAuthButtons.tsx';

interface AuthViewProps {
  mode: 'login' | 'signup' | 'forgot-password';
  onSwitchMode: (mode: 'login' | 'signup' | 'forgot-password') => void;
  onAuthenticated: (profile: CrucibleProfileState) => void;
  onBackHome: () => void;
}

function suggestHandle(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 20);
}

export function AuthView({ mode, onSwitchMode, onAuthenticated, onBackHome }: AuthViewProps) {
  const [fullName, setFullName] = useState('');
  const [handle, setHandle] = useState('');
  const [handleTouched, setHandleTouched] = useState(false);
  const [emailOrId, setEmailOrId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [demoBusy, setDemoBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [unconfiguredOAuth, setUnconfiguredOAuth] = useState<OAuthProviderId | null>(null);

  // Forgot / Reset Password flow
  const [resetRequested, setResetRequested] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetStatusMsg, setResetStatusMsg] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const err = params.get('oauthError');
    const unconf = params.get('oauthUnconfigured') as OAuthProviderId | null;
    if (err) {
      setErrorMsg(err);
    }
    if (unconf && ['google', 'github', 'apple'].includes(unconf)) {
      setUnconfiguredOAuth(unconf);
    }
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    setBusy(true);
    try {
      if (mode === 'signup') {
        const res = await api.register({
          fullName,
          handle: handle || suggestHandle(fullName) || 'learner',
          email: emailOrId,
          password,
        });
        onAuthenticated(res.profile);
      } else {
        const res = await api.login({ identifier: emailOrId, password });
        onAuthenticated(res.profile);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function handleForgotRequest(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    setBusy(true);
    try {
      const res = await api.forgotPassword(emailOrId);
      setResetRequested(true);
      setResetStatusMsg(res.message);
      if (res.devResetToken) {
        setResetToken(res.devResetToken);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not start password reset.');
    } finally {
      setBusy(false);
    }
  }

  async function handleCompleteReset(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    setBusy(true);
    try {
      const res = await api.resetPassword({ token: resetToken, newPassword });
      onAuthenticated(res.profile);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid or expired reset token.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDemoSignIn() {
    setErrorMsg('');
    setDemoBusy(true);
    try {
      const res = await api.demoLogin();
      onAuthenticated(res.profile);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not open demo account.');
    } finally {
      setDemoBusy(false);
    }
  }

  return (
    <div className="h-screen w-full overflow-y-auto overflow-x-hidden app-frame flex flex-col justify-between px-4 py-6 sm:px-6">
      {/* Top Return Bar */}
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

      {/* Centered Auth Card */}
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

        {/* Mode Switcher */}
        {mode !== 'forgot-password' && (
          <div className="grid grid-cols-2 rounded-xl border border-white/[0.08] bg-[#0B0A09] p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setErrorMsg('');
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

        {/* OAuth Social Logins (Google / GitHub / Apple ID) */}
        {mode !== 'forgot-password' && (
          <>
            <SocialAuthButtons
              verb="Continue"
              initialUnconfiguredProvider={unconfiguredOAuth}
              onAuthenticated={onAuthenticated}
              onError={setErrorMsg}
            />

            <div className="relative flex items-center py-0.5">
              <div className="flex-grow border-t border-white/[0.08]" />
              <span className="mx-3 text-[11px] uppercase tracking-wider text-[#8A817A]">
                Or with email
              </span>
              <div className="flex-grow border-t border-white/[0.08]" />
            </div>
          </>
        )}

        {/* Forgot / Reset Password View */}
        {mode === 'forgot-password' ? (
          <div className="space-y-4">
            <div className="space-y-1">
              <h1 className="font-display text-lg font-bold text-[#F6F1EB]">Reset your password</h1>
              <p className="text-xs text-[#C7BDB4] m-0">
                Enter your account email or handle to generate a reset token.
              </p>
            </div>

            {!resetRequested ? (
              <form onSubmit={handleForgotRequest} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="reset-identifier" className="block text-xs font-semibold text-[#E7DFD7]">
                    Email Address or @handle
                  </label>
                  <input
                    id="reset-identifier"
                    type="text"
                    required
                    value={emailOrId}
                    onChange={(e) => setEmailOrId(e.target.value)}
                    placeholder="you@college.edu or nimal"
                    className="w-full rounded-xl border border-white/[0.12] bg-[#0B0A09] px-3.5 py-2.5 text-sm text-[#F6F1EB] outline-none focus:border-[#FF7A18]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="ember-button w-full py-3 rounded-xl text-sm font-bold cursor-pointer"
                >
                  {busy ? 'Generating Reset...' : 'Send Reset Link'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleCompleteReset} className="space-y-3.5">
                <div className="rounded-xl border border-[#34D399]/35 bg-[#064E3B]/25 p-3 text-xs text-[#D1FAE5] flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
                  <div>{resetStatusMsg}</div>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="reset-token-input" className="block text-xs font-semibold text-[#E7DFD7]">
                    Reset Token
                  </label>
                  <input
                    id="reset-token-input"
                    type="text"
                    required
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    placeholder="Paste reset token"
                    className="w-full rounded-xl border border-white/[0.12] bg-[#0B0A09] px-3.5 py-2 font-mono-tech text-xs text-[#FFD09B] outline-none focus:border-[#FF7A18]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="reset-new-password" className="block text-xs font-semibold text-[#E7DFD7]">
                    New Password
                  </label>
                  <input
                    id="reset-new-password"
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full rounded-xl border border-white/[0.12] bg-[#0B0A09] px-3.5 py-2.5 text-sm text-[#F6F1EB] outline-none focus:border-[#FF7A18]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="ember-button w-full py-3 rounded-xl text-sm font-bold cursor-pointer"
                >
                  {busy ? 'Updating...' : 'Set New Password & Sign In'}
                </button>
              </form>
            )}

            <button
              type="button"
              onClick={() => {
                setResetRequested(false);
                setErrorMsg('');
                onSwitchMode('login');
              }}
              className="w-full text-center text-xs font-semibold text-[#C7BDB4] hover:text-white cursor-pointer pt-1"
            >
              ← Back to Log In
            </button>
          </div>
        ) : (
          /* Standard Email/Password Form */
          <>
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'signup' && (
                <>
                  <div className="space-y-1.5">
                    <label htmlFor="auth-fullname" className="block text-xs font-semibold text-[#E7DFD7]">
                      Full Name
                    </label>
                    <input
                      id="auth-fullname"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => {
                        const next = e.target.value;
                        setFullName(next);
                        if (!handleTouched) {
                          setHandle(suggestHandle(next));
                        }
                      }}
                      placeholder="Nimal Perera"
                      className="w-full rounded-xl border border-white/[0.12] bg-[#0B0A09] px-3.5 py-2.5 text-sm text-[#F6F1EB] outline-none focus:border-[#FF7A18]"
                    />
                    <div className="text-[11px] text-[#9A9189]">
                      Used on your academy profile and optional Verified Certificate.
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="auth-handle" className="block text-xs font-semibold text-[#E7DFD7]">
                      Username Handle
                    </label>
                    <div className="flex items-center rounded-xl border border-white/[0.12] bg-[#0B0A09] px-3.5 focus-within:border-[#FF7A18]">
                      <span className="text-sm font-mono-tech text-[#8A817A] mr-1">@</span>
                      <input
                        id="auth-handle"
                        type="text"
                        required
                        value={handle}
                        onChange={(e) => {
                          setHandleTouched(true);
                          setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''));
                        }}
                        placeholder="nimal"
                        className="w-full py-2.5 bg-transparent text-sm text-[#F6F1EB] outline-none font-mono-tech"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="space-y-1.5">
                <label htmlFor="auth-email" className="block text-xs font-semibold text-[#E7DFD7]">
                  {mode === 'signup' ? 'Email Address' : 'Email Address or @handle'}
                </label>
                <input
                  id="auth-email"
                  type={mode === 'signup' ? 'email' : 'text'}
                  required
                  value={emailOrId}
                  onChange={(e) => setEmailOrId(e.target.value)}
                  placeholder={mode === 'signup' ? 'you@college.edu' : 'you@college.edu or nimal'}
                  className="w-full rounded-xl border border-white/[0.12] bg-[#0B0A09] px-3.5 py-2.5 text-sm text-[#F6F1EB] outline-none focus:border-[#FF7A18]"
                />
              </div>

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
                        setResetRequested(false);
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

              <button
                type="submit"
                disabled={busy}
                className="ember-button w-full inline-flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold cursor-pointer disabled:opacity-60"
              >
                <span>
                  {busy
                    ? mode === 'signup'
                      ? 'Creating Account...'
                      : 'Signing In...'
                    : mode === 'signup'
                    ? 'Start Learning Python Free'
                    : 'Sign In to Academy'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="space-y-2 border-t border-white/[0.08] pt-4">
              <button
                type="button"
                disabled={demoBusy}
                onClick={handleDemoSignIn}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#FF7A18]/40 bg-[#1B130E] py-2.5 text-xs font-bold text-[#FFD09B] hover:bg-[#241810] cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 text-[#FF8A2B] fill-current" />
                <span>{demoBusy ? 'Signing In...' : 'Try Demo Learner (@nimal)'}</span>
              </button>
              <div className="text-center text-[11px] text-[#9A9189]">
                Demo account: <code className="text-[#C7BDB4]">nimal@crucible.dev</code> /{' '}
                <code className="text-[#C7BDB4]">crucible-demo</code>
              </div>
            </div>
          </>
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
