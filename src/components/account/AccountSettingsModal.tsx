import { useState } from 'react';
import { Check, CreditCard, KeyRound, Link2, Unlink, UserCheck, X } from 'lucide-react';
import { api } from '../../api/client.ts';
import type { CrucibleProfileState, OAuthProviderId } from '../../types/curriculum.ts';
import { SocialAuthButtons } from '../auth/SocialAuthButtons.tsx';

interface AccountSettingsModalProps {
  profile: CrucibleProfileState;
  onProfileUpdate: (profile: CrucibleProfileState) => void;
  onClose: () => void;
}

export function AccountSettingsModal({
  profile,
  onProfileUpdate,
  onClose,
}: AccountSettingsModalProps) {
  const [fullName, setFullName] = useState(profile.learner.fullName);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const linked = profile.learner.linkedProviders || [];
  const receipts = profile.paymentReceipts || (profile.paymentReceipt ? [profile.paymentReceipt] : []);

  async function saveProfileName(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName.trim()) return;
    setBusy(true);
    setErrMsg('');
    setStatusMsg('');
    try {
      const updated = await api.patchProfile({ fullName: fullName.trim() });
      onProfileUpdate(updated);
      setStatusMsg('Profile name updated.');
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setBusy(false);
    }
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrMsg('');
    setStatusMsg('');
    try {
      const res = await api.changePassword({ currentPassword, newPassword });
      onProfileUpdate(res.profile);
      setCurrentPassword('');
      setNewPassword('');
      setStatusMsg('Password updated cleanly.');
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Could not update password.');
    } finally {
      setBusy(false);
    }
  }

  async function handleUnlink(provider: OAuthProviderId) {
    setBusy(true);
    setErrMsg('');
    setStatusMsg('');
    try {
      const res = await api.unlinkOAuth(provider);
      onProfileUpdate(res.profile);
      setStatusMsg(`${provider} unlinked.`);
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Cannot unlink provider.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-settings-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto forge-card-glow p-6 space-y-5">
        <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] pb-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF8A2B]">
              Learner Account &amp; Sign-Ins
            </div>
            <h2 id="account-settings-title" className="font-display text-lg font-bold text-[#F6F1EB]">
              @{profile.learner.handle} · Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="text-[#9A9189] hover:text-white cursor-pointer p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {statusMsg && (
          <div className="rounded-xl border border-[#34D399]/35 bg-[#064E3B]/25 px-3.5 py-2 text-xs text-[#A7F3D0] flex items-center gap-2">
            <Check className="w-3.5 h-3.5 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}
        {errMsg && (
          <div className="rounded-xl border border-[#F59E0B]/40 bg-[#451A03]/40 px-3.5 py-2 text-xs text-[#FDE68A]">
            {errMsg}
          </div>
        )}

        {/* Profile Info */}
        <form onSubmit={saveProfileName} className="space-y-2.5 text-xs">
          <div className="inline-flex items-center gap-1.5 font-bold text-[#FFB347]">
            <UserCheck className="w-3.5 h-3.5" /> Identity &amp; Certificate Name
          </div>
          <div className="text-[#9A9189]">
            Email: <span className="text-[#E7DFD7]">{profile.learner.email || 'None'}</span>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="flex-1 rounded-xl border border-white/[0.12] bg-[#0B0A09] px-3 py-2 text-xs text-[#F6F1EB] outline-none focus:border-[#FF7A18]"
            />
            <button
              type="submit"
              disabled={busy}
              className="ember-button px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
            >
              Save Name
            </button>
          </div>
        </form>

        {/* Connected OAuth Sign-Ins */}
        <div className="space-y-3 border-t border-white/[0.08] pt-4 text-xs">
          <div className="inline-flex items-center gap-1.5 font-bold text-[#FFB347]">
            <Link2 className="w-3.5 h-3.5" /> Connected Sign-In Providers
          </div>

          {linked.length > 0 && (
            <div className="space-y-1.5">
              {linked.map((acc) => (
                <div
                  key={acc.provider}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#34D399]/30 bg-[#064E3B]/20 px-3 py-2"
                >
                  <div>
                    <span className="font-bold uppercase text-[#A7F3D0]">{acc.provider}</span>
                    <span className="text-[#D1FAE5] ml-2">{acc.email}</span>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleUnlink(acc.provider)}
                    className="inline-flex items-center gap-1 text-[11px] text-[#C7BDB4] hover:text-[#FDE68A] cursor-pointer"
                  >
                    <Unlink className="w-3 h-3" /> Unlink
                  </button>
                </div>
              ))}
            </div>
          )}

          <SocialAuthButtons
            verb="Link"
            onAuthenticated={(nextProfile) => {
              onProfileUpdate(nextProfile);
              setStatusMsg('Sign-in provider linked to your account.');
            }}
            onError={setErrMsg}
          />
        </div>

        {/* Password Security */}
        <form onSubmit={savePassword} className="space-y-2.5 border-t border-white/[0.08] pt-4 text-xs">
          <div className="inline-flex items-center gap-1.5 font-bold text-[#FFB347]">
            <KeyRound className="w-3.5 h-3.5" />{' '}
            {profile.learner.hasPassword ? 'Change Password' : 'Set Account Password'}
          </div>
          {profile.learner.hasPassword && (
            <input
              type="password"
              required
              placeholder="Current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-xl border border-white/[0.12] bg-[#0B0A09] px-3 py-2 text-xs text-[#F6F1EB] outline-none focus:border-[#FF7A18]"
            />
          )}
          <div className="flex gap-2">
            <input
              type="password"
              required
              minLength={6}
              placeholder="New password (min 6 characters)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="flex-1 rounded-xl border border-white/[0.12] bg-[#0B0A09] px-3 py-2 text-xs text-[#F6F1EB] outline-none focus:border-[#FF7A18]"
            />
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl border border-[#FF7A18]/45 bg-[#FF6A00]/15 px-3.5 py-2 text-xs font-bold text-[#FFB347] hover:bg-[#FF6A00]/25 cursor-pointer"
            >
              Update
            </button>
          </div>
        </form>

        {/* Payment Receipts */}
        <div className="space-y-2 border-t border-white/[0.08] pt-4 text-xs">
          <div className="inline-flex items-center gap-1.5 font-bold text-[#FFB347]">
            <CreditCard className="w-3.5 h-3.5" /> Assessment Payment Receipts
          </div>
          {receipts.length === 0 ? (
            <p className="text-[#9A9189] m-0">
              No charges — all 48 lessons and 3 projects are free.
            </p>
          ) : (
            <div className="space-y-1.5">
              {receipts.map((r) => (
                <div
                  key={r.receiptId}
                  className="rounded-xl border border-white/[0.08] bg-[#0B0A09] px-3 py-2 flex items-center justify-between"
                >
                  <div>
                    <div className="font-mono-tech text-[#FFD09B]">{r.receiptId}</div>
                    <div className="text-[11px] text-[#9A9189]">{r.methodLabel}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-[#A7F3D0]">{r.amountUsd}</div>
                    <div className="text-[10.5px] text-[#8A817A]">
                      {new Date(r.paidAt).toLocaleDateString('en-US')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
