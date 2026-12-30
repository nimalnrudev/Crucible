import { useEffect, useState, type ReactNode } from 'react';
import { ArrowRight, ChevronDown, ChevronRight, KeyRound, X } from 'lucide-react';
import { api } from '../../api/client.ts';
import type { CrucibleProfileState, OAuthProviderId, OAuthProviderStatus } from '../../types/curriculum.ts';

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function GitHubLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 shrink-0" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.77.11 3.06.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.15 0 1.55-.01 2.8-.01 3.18 0 .31.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function AppleLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 shrink-0" aria-hidden="true">
      <path d="M16.365 12.69c-.02-2.24 1.83-3.32 1.91-3.37-1.04-1.52-2.66-1.73-3.23-1.75-1.36-.14-2.68.81-3.37.81-.7 0-1.76-.79-2.9-.77-1.48.02-2.85.86-3.61 2.18-1.55 2.69-.39 6.66 1.1 8.83.73 1.06 1.6 2.25 2.75 2.21 1.1-.04 1.52-.71 2.85-.71 1.32 0 1.7.71 2.86.69 1.19-.02 1.94-1.08 2.66-2.14.84-1.23 1.18-2.42 1.2-2.48-.03-.01-2.2-.84-2.22-3.5Zm-2.21-6.56c.61-.74 1.02-1.76.91-2.79-.88.04-1.95.59-2.58 1.32-.56.65-1.06 1.7-.92 2.7.99.08 1.98-.5 2.59-1.23Z" />
    </svg>
  );
}

const DEFAULT_SANDBOX_PROFILES: Record<OAuthProviderId, { email: string; displayName: string }> = {
  google: { email: 'aarav.sharma@gmail.com', displayName: 'Aarav Sharma' },
  github: { email: 'aarav-dev@users.noreply.github.com', displayName: 'Aarav Dev' },
  apple: { email: 'aarav@icloud.com', displayName: 'Aarav S.' },
};

interface SocialAuthButtonsProps {
  verb?: 'Continue' | 'Link';
  initialUnconfiguredProvider?: OAuthProviderId | null;
  onAuthenticated: (profile: CrucibleProfileState) => void;
  onError?: (msg: string) => void;
}

export function SocialAuthButtons({
  verb = 'Continue',
  initialUnconfiguredProvider = null,
  onAuthenticated,
  onError,
}: SocialAuthButtonsProps) {
  const [providers, setProviders] = useState<OAuthProviderStatus[]>([]);
  const [modalProvider, setModalProvider] = useState<OAuthProviderStatus | null>(null);
  const [sandboxEmail, setSandboxEmail] = useState('');
  const [sandboxName, setSandboxName] = useState('');
  const [showEnvSetup, setShowEnvSetup] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .getOAuthProviders()
      .then((res) => {
        setProviders(res.providers);
        if (initialUnconfiguredProvider) {
          const found = res.providers.find((p) => p.id === initialUnconfiguredProvider);
          if (found && !found.configured) {
            openLocalModal(found);
          }
        }
      })
      .catch(() => {});
  }, [initialUnconfiguredProvider]);

  function openLocalModal(status: OAuthProviderStatus) {
    const preset = DEFAULT_SANDBOX_PROFILES[status.id];
    setSandboxEmail(preset.email);
    setSandboxName(preset.displayName);
    setShowEnvSetup(false);
    setModalProvider(status);
  }

  function handleProviderClick(id: OAuthProviderId) {
    const status = providers.find((p) => p.id === id);
    if (status?.configured) {
      window.location.href = `/api/auth/oauth/${encodeURIComponent(id)}/start`;
      return;
    }
    openLocalModal(
      status || {
        id,
        name: id === 'google' ? 'Google' : id === 'github' ? 'GitHub' : 'Apple',
        configured: false,
        callbackUrl: `${window.location.origin}/api/auth/oauth/${id}/callback`,
        requiredEnvVars: [],
      }
    );
  }

  async function submitLocalOAuth(e: React.FormEvent) {
    e.preventDefault();
    if (!modalProvider) return;
    setBusy(true);
    try {
      const res = await api.localOAuthSignIn({
        provider: modalProvider.id,
        email: sandboxEmail,
        displayName: sandboxName,
      });
      setModalProvider(null);
      onAuthenticated(res.profile);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'Could not complete provider sign-in.');
      setModalProvider(null);
    } finally {
      setBusy(false);
    }
  }

  const buttons: Array<{ id: OAuthProviderId; label: string; icon: ReactNode }> = [
    { id: 'google', label: `${verb} with Google`, icon: <GoogleLogo /> },
    { id: 'github', label: `${verb} with GitHub`, icon: <GitHubLogo /> },
    { id: 'apple', label: `${verb} with Apple`, icon: <AppleLogo /> },
  ];

  return (
    <>
      <div className="space-y-2">
        {buttons.map((b) => {
          const status = providers.find((p) => p.id === b.id);
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => handleProviderClick(b.id)}
              className="w-full flex items-center justify-between gap-3 rounded-xl border border-white/[0.12] bg-[#12100E] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#F6F1EB] hover:border-[#FF7A18]/55 hover:bg-[#191512] cursor-pointer"
            >
              <span className="flex items-center gap-3">
                {b.icon}
                <span>{b.label}</span>
              </span>
              <span className="rounded-md border border-white/[0.08] bg-[#0B0A09] px-2 py-0.5 font-mono-tech text-[10px] text-[#9A9189]">
                {status?.configured ? 'Live OAuth' : 'Local Dev'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Local OAuth Sandbox & Developer Key Guide Modal */}
      {modalProvider && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="oauth-preview-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-md forge-card-glow p-6 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] pb-3">
              <div className="flex items-center gap-2.5">
                {modalProvider.id === 'google' && <GoogleLogo />}
                {modalProvider.id === 'github' && <GitHubLogo />}
                {modalProvider.id === 'apple' && <AppleLogo />}
                <div>
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#FFB347]">
                    Local Development OAuth Preview
                  </div>
                  <h2 id="oauth-preview-title" className="font-display text-lg font-bold text-[#F6F1EB]">
                    {verb} with {modalProvider.name}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalProvider(null)}
                aria-label="Close"
                className="text-[#9A9189] hover:text-white cursor-pointer p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl border border-[#FF7A18]/25 bg-[#16110D] p-3 text-xs text-[#FFD09B] leading-relaxed">
              Live <strong>{modalProvider.name}</strong> OAuth credentials are not set in{' '}
              <code className="text-white">.env</code> yet. Use this local test sign-in below to create &amp; link a real SQLite{' '}
              <code className="text-white">oauth_accounts</code> record, or add your keys below for live redirects.
            </div>

            <form onSubmit={submitLocalOAuth} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label htmlFor="oauth-local-name" className="block font-semibold text-[#E7DFD7]">
                  {modalProvider.name} Display Name
                </label>
                <input
                  id="oauth-local-name"
                  type="text"
                  required
                  value={sandboxName}
                  onChange={(e) => setSandboxName(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.12] bg-[#0B0A09] px-3 py-2 text-sm text-[#F6F1EB] outline-none focus:border-[#FF7A18]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="oauth-local-email" className="block font-semibold text-[#E7DFD7]">
                  {modalProvider.name} Verified Email
                </label>
                <input
                  id="oauth-local-email"
                  type="email"
                  required
                  value={sandboxEmail}
                  onChange={(e) => setSandboxEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.12] bg-[#0B0A09] px-3 py-2 text-sm text-[#F6F1EB] outline-none focus:border-[#FF7A18]"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="ember-button w-full inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs sm:text-sm font-bold cursor-pointer"
              >
                <span>
                  {busy ? 'Signing in...' : `${verb} with ${modalProvider.name} (Local Test)`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="border-t border-white/[0.08] pt-3">
              <button
                type="button"
                onClick={() => setShowEnvSetup((v) => !v)}
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#C7BDB4] hover:text-white cursor-pointer"
              >
                {showEnvSetup ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                <KeyRound className="w-3.5 h-3.5 text-[#FF8A2B]" />
                <span>How to enable live {modalProvider.name} OAuth in .env</span>
              </button>

              {showEnvSetup && (
                <div className="mt-2 rounded-xl border border-white/[0.08] bg-[#0B0A09] p-3 font-mono-tech text-[10.5px] text-[#C7BDB4] space-y-1 break-all">
                  <div className="text-[#FFB347]">Redirect / Callback URI:</div>
                  <div>{modalProvider.callbackUrl}</div>
                  <div className="text-[#FFB347] pt-1">Required .env variables:</div>
                  {modalProvider.requiredEnvVars.map((envVar) => (
                    <div key={envVar}>{envVar}=...</div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
