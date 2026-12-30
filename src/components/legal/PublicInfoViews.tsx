import { ArrowLeft, Compass, Flame, ShieldCheck } from 'lucide-react';
import { CRUCIBLE_MOTTO } from '../../data/courses/courseStructure.ts';
import { CrucibleLogo } from '../common/ForgeArtwork.tsx';

function PublicShell({
  title,
  onBackHome,
  children,
}: {
  title: string;
  onBackHome: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="h-screen w-full overflow-y-auto overflow-x-hidden app-frame text-[#F6F1EB]">
      <header className="border-b border-white/[0.08] bg-[#0B0A09]/92 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#C7BDB4] hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#FF8A2B]" />
            <span>Back to Crucible</span>
          </button>
          <div className="flex items-center gap-2">
            <CrucibleLogo className="w-6 h-6" />
            <span className="font-display text-sm font-bold">{title}</span>
          </div>
          <div className="text-[11px] text-[#9A9189] hidden sm:block">{CRUCIBLE_MOTTO}</div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">{children}</main>
    </div>
  );
}

export function PrivacyView({ onBackHome }: { onBackHome: () => void }) {
  return (
    <PublicShell title="Privacy Notice" onBackHome={onBackHome}>
      <section className="forge-card p-6 sm:p-8 space-y-4 text-sm text-[#D6CEC6] leading-relaxed">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF8A2B]">
          <ShieldCheck className="w-4 h-4" /> Plain-Language Privacy
        </div>
        <h1 className="font-display text-2xl font-bold text-[#F6F1EB]">Privacy Policy</h1>
        <p>
          Crucible stores your learning account (name, handle, email, linked Google/GitHub/Apple identifier if you use one), Python exercise code, lesson completion progress, payment receipts for the monitored assessment, and verified certificates in its SQLite database solely to run your Python Basics learning path.
        </p>
        <p>
          Passwords are salted and hashed with <code className="font-mono-tech text-[#FFD09B]">scrypt</code>; sessions use <code className="font-mono-tech text-[#FFD09B]">HttpOnly</code> cookies. We do not sell learner profiles or run advertising trackers. Issued certificates are publicly verifiable by ID at <code className="font-mono-tech text-[#FFD09B]">/verify/:id</code> so anyone you share your certificate with can confirm authenticity.
        </p>
      </section>
    </PublicShell>
  );
}

export function TermsView({ onBackHome }: { onBackHome: () => void }) {
  return (
    <PublicShell title="Terms & Credential Scope" onBackHome={onBackHome}>
      <section className="forge-card p-6 sm:p-8 space-y-4 text-sm text-[#D6CEC6] leading-relaxed">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF8A2B]">
          <Flame className="w-4 h-4" /> Honest Commitments
        </div>
        <h1 className="font-display text-2xl font-bold text-[#F6F1EB]">Terms of Use</h1>
        <p>
          All 48 Python Basics lessons, 3 major projects, interactive hints, Socratic guide, and spaced reviews are completely free. Only the final timed Monitored Assessment + Verified Certificate carries a one-time fee ($19) after you complete the coursework.
        </p>
        <p>
          <strong>Credential Scope:</strong> Passing the monitored assessment proves unaided completion of Crucible Python Basics tasks during the timed session. Crucible certificates do not imply college credit, accreditation, or guaranteed employment.
        </p>
      </section>
    </PublicShell>
  );
}

export function NotFoundView({
  onBackHome,
  onOpenAcademy,
  isAuthenticated,
}: {
  onBackHome: () => void;
  onOpenAcademy: () => void;
  isAuthenticated: boolean;
}) {
  return (
    <PublicShell title="Page Not Found" onBackHome={onBackHome}>
      <section className="forge-card-glow p-8 text-center space-y-4">
        <Compass className="w-10 h-10 text-[#FF8A2B] mx-auto" />
        <div className="font-mono-tech text-xs font-bold uppercase tracking-widest text-[#FFB347]">
          404 · Unknown Path
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F6F1EB]">
          We could not find that page
        </h1>
        <p className="text-sm text-[#C7BDB4] max-w-md mx-auto">
          The page URL may have a typo or does not exist. Head back to Crucible or jump straight into your Python lessons.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onBackHome}
            className="ember-button px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
          >
            Back to Home
          </button>
          {isAuthenticated && (
            <button
              type="button"
              onClick={onOpenAcademy}
              className="rounded-xl border border-white/[0.12] bg-[#141210] px-5 py-2.5 text-xs font-semibold text-[#F6F1EB] cursor-pointer"
            >
              Open Academy
            </button>
          )}
        </div>
      </section>
    </PublicShell>
  );
}
