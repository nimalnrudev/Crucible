import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Download,
  Flame,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../../api/client.ts';
import { CRUCIBLE_MOTTO } from '../../data/courses/courseStructure.ts';
import type { VerificationCertificate } from '../../types/curriculum.ts';
import { downloadCertificatePdf } from '../../utils/certificatePdf.ts';
import {
  CertificateFlameMedallion,
  CrucibleLogo,
  QrVerificationMatrix,
  VerifiedSealBadge,
} from '../common/ForgeArtwork.tsx';

interface VerifyCertificateViewProps {
  initialSlug?: string;
  onBackHome: () => void;
  onOpenAcademy: () => void;
  isAuthenticated: boolean;
}

export function VerifyCertificateView({
  initialSlug = '',
  onBackHome,
  onOpenAcademy,
  isAuthenticated,
}: VerifyCertificateViewProps) {
  const [slugInput, setSlugInput] = useState(initialSlug);
  const [loading, setLoading] = useState(Boolean(initialSlug));
  const [cert, setCert] = useState<VerificationCertificate | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [downloaded, setDownloaded] = useState(false);

  async function lookup(targetSlug: string) {
    const clean = targetSlug.trim();
    if (!clean) {
      setCert(null);
      setErrorMsg('');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.verifyCertificate(clean);
      setCert(res.certificate);
    } catch (err) {
      setCert(null);
      setErrorMsg(
        err instanceof Error ? err.message : 'No verified Crucible certificate found with that ID.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setSlugInput(initialSlug);
    if (initialSlug) {
      lookup(initialSlug);
    } else {
      setCert(null);
      setErrorMsg('');
    }
  }, [initialSlug]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    lookup(slugInput);
  }

  return (
    <div className="h-screen w-full overflow-y-auto overflow-x-hidden app-frame text-[#F6F1EB]">
      <header className="border-b border-white/[0.08] bg-[#0B0A09]/92 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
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
            <span className="font-display text-sm font-bold">Credential Verification</span>
          </div>

          {isAuthenticated && (
            <button
              type="button"
              onClick={onOpenAcademy}
              className="rounded-xl border border-[#FF7A18]/40 bg-[#FF6A00]/15 px-3 py-1.5 text-xs font-bold text-[#FFB347] cursor-pointer"
            >
              Academy
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        {/* Lookup Box */}
        <section className="forge-card p-5 sm:p-6 space-y-4">
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase tracking-wider text-[#FF8A2B]">
              Public Credential Check
            </div>
            <h1 className="font-display text-2xl font-bold text-[#F6F1EB]">
              Verify a Python Basics Certificate
            </h1>
            <p className="text-xs sm:text-sm text-[#C7BDB4] m-0">
              Confirm authentic completion of all 48 lessons, 3 major projects, and the unaided monitored assessment.
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={slugInput}
              onChange={(e) => setSlugInput(e.target.value)}
              placeholder="Paste Certificate ID (e.g. crb-nimal-pybasics-...)"
              className="flex-1 rounded-xl border border-white/[0.12] bg-[#0B0A09] px-4 py-2.5 text-sm font-mono-tech text-[#F6F1EB] outline-none focus:border-[#FF7A18]"
            />
            <button
              type="submit"
              className="ember-button inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold cursor-pointer shrink-0"
            >
              <Search className="w-4 h-4" />
              <span>{loading ? 'Checking...' : 'Check Credential'}</span>
            </button>
          </form>
        </section>

        {errorMsg && (
          <section className="forge-card p-6 flex items-start gap-3 border-[#F59E0B]/40">
            <ShieldAlert className="w-5 h-5 text-[#FBBF24] shrink-0 mt-0.5" />
            <div className="space-y-1 text-sm">
              <div className="font-bold text-[#FDE68A]">Credential Not Found</div>
              <p className="text-xs text-[#C7BDB4] m-0">{errorMsg}</p>
            </div>
          </section>
        )}

        {cert && (
          <section className="forge-card-glow p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
              <div className="flex items-center gap-4">
                <CertificateFlameMedallion className="w-16 h-16 shrink-0" />
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#34D399]">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Authentic Crucible Record</span>
                  </div>
                  <h2 className="font-display text-2xl font-bold text-[#F6F1EB] mt-0.5">
                    {cert.recipientName}
                  </h2>
                  <div className="text-xs text-[#9A9189]">@{cert.recipientHandle}</div>
                </div>
              </div>

              <VerifiedSealBadge />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="rounded-xl border border-white/[0.08] bg-[#0B0A09] p-3">
                <div className="font-display text-lg font-bold text-[#F6F1EB]">{cert.scorePct}%</div>
                <div className="text-[11px] text-[#9A9189]">Exam Score</div>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#0B0A09] p-3">
                <div className="font-display text-lg font-bold text-[#F6F1EB]">
                  {cert.telemetry.lessonsCompleted}/48
                </div>
                <div className="text-[11px] text-[#9A9189]">Lessons</div>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#0B0A09] p-3">
                <div className="font-display text-lg font-bold text-[#F6F1EB]">
                  {cert.telemetry.projectsCompleted}/3
                </div>
                <div className="text-[11px] text-[#9A9189]">Projects</div>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#0B0A09] p-3">
                <div className="font-display text-lg font-bold text-[#FFB347]">
                  {cert.xpTotal.toLocaleString()}
                </div>
                <div className="text-[11px] text-[#9A9189]">Verified XP</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="space-y-1 text-xs text-[#C7BDB4] min-w-0">
                <div>
                  <span className="text-[#8A817A]">Course:</span>{' '}
                  <strong className="text-[#F6F1EB]">{cert.courseTitle}</strong>
                </div>
                <div>
                  <span className="text-[#8A817A]">Issued:</span>{' '}
                  {new Date(cert.issuedAt).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </div>
                <div className="font-mono-tech text-[11px] text-[#FFD09B] break-all">
                  ID: {cert.slug}
                </div>
                <div className="font-mono-tech text-[10.5px] text-[#8A817A] break-all">
                  SHA-256: {cert.signatureSha256}
                </div>
              </div>

              <QrVerificationMatrix seed={`${cert.slug}:${cert.signatureSha256}`} size={84} />
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-[#100E0C] px-4 py-3 text-xs text-[#C7BDB4] flex flex-wrap items-center justify-between gap-3">
              <span>
                Certifies unaided, monitored performance on Crucible tasks only. Does not claim university credit or third-party endorsement.
              </span>
              <button
                type="button"
                onClick={() => {
                  downloadCertificatePdf(cert);
                  setDownloaded(true);
                  setTimeout(() => setDownloaded(false), 2000);
                }}
                className="ember-button inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer shrink-0"
              >
                {downloaded ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
                <span>{downloaded ? 'PDF Downloaded' : 'Download PDF'}</span>
              </button>
            </div>
          </section>
        )}

        <div className="text-center text-xs text-[#8A817A] flex items-center justify-center gap-1.5 pt-2">
          <Flame className="w-3.5 h-3.5 text-[#FF7A18]" />
          <span>Crucible · {CRUCIBLE_MOTTO}</span>
        </div>
      </main>
    </div>
  );
}
