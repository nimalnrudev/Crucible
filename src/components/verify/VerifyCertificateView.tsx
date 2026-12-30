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
import { CRUCIBLE_MOTTO } from '../../data/courses/courseStructure.ts';
import { extractErrorCode, extractErrorMessage } from '../../lib/supabase.ts';
import { verifyCertificatePublicRpc } from '../../lib/supabaseStore.ts';
import type { PublicCertificateLookupResult, VerificationCertificate } from '../../types/curriculum.ts';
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
  const [result, setResult] = useState<PublicCertificateLookupResult | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [errorTitle, setErrorTitle] = useState('Not Found');
  const [downloaded, setDownloaded] = useState(false);

  async function lookup(targetCode: string) {
    const clean = targetCode.trim();
    if (!clean) {
      setResult(null);
      setErrorMsg('');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      const found = await verifyCertificatePublicRpc(clean);
      if (!found) {
        setResult(null);
        setErrorTitle('Certificate Not Found');
        setErrorMsg('No active certificate matches that verification code. Check for typos or revoked status.');
      } else {
        setResult(found);
      }
    } catch (err) {
      setResult(null);
      const code = extractErrorCode(err);
      const msg = extractErrorMessage(err);
      if (code === 'PGRST202' || msg.includes('verify_certificate')) {
        setErrorTitle('Verification Database Setup Needed');
        setErrorMsg(
          'The public.verify_certificate(code) RPC function is not installed in Supabase yet. Run the Step 2 SQL schema in Supabase SQL Editor first.'
        );
      } else {
        setErrorTitle('Unable to Verify Right Now');
        setErrorMsg(
          msg || 'Could not reach the certificate verification service. Please check your connection and try again.'
        );
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setSlugInput(initialSlug);
    if (initialSlug) {
      lookup(initialSlug);
    } else {
      setResult(null);
      setErrorMsg('');
    }
  }, [initialSlug]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    lookup(slugInput);
  }

  function handleDownloadPdf() {
    if (!result) return;
    const pdfPayload: VerificationCertificate = {
      slug: result.verificationCode,
      recipientName: result.displayName,
      recipientHandle: result.displayName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      courseTitle: result.course,
      scorePct: result.score ?? 100,
      issuedAt: result.issuedAt,
      xpTotal: 0,
      signatureSha256: result.verificationCode,
      telemetry: {
        lessonsCompleted: 48,
        projectsCompleted: 3,
        hiddenTestsPassed: 0,
        hiddenTestsTotal: 0,
        completionSeconds: 0,
      },
    };
    downloadCertificatePdf(pdfPayload);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2000);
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
        <section className="forge-card p-5 sm:p-6 space-y-4">
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase tracking-wider text-[#FF8A2B]">
              Public Credential Check
            </div>
            <h1 className="font-display text-2xl font-bold text-[#F6F1EB]">
              Verify a Python Basics Certificate
            </h1>
            <p className="text-xs sm:text-sm text-[#C7BDB4] m-0">
              Checks public verification records via Supabase without exposing any private learner data.
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={slugInput}
              onChange={(e) => setSlugInput(e.target.value)}
              placeholder="Paste verification code (e.g. CRB-PY-2026-...)"
              className="flex-1 rounded-xl border border-white/[0.12] bg-[#0B0A09] px-4 py-2.5 text-sm font-mono-tech text-[#F6F1EB] outline-none focus:border-[#FF7A18]"
            />
            <button
              type="submit"
              className="ember-button inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold cursor-pointer shrink-0"
            >
              <Search className="w-4 h-4" />
              <span>{loading ? 'Checking...' : 'Verify Code'}</span>
            </button>
          </form>
        </section>

        {errorMsg && (
          <section className="forge-card p-6 flex items-start gap-3 border-[#F59E0B]/40">
            <ShieldAlert className="w-5 h-5 text-[#FBBF24] shrink-0 mt-0.5" />
            <div className="space-y-1 text-sm">
              <div className="font-bold text-[#FDE68A]">{errorTitle}</div>
              <p className="text-xs text-[#C7BDB4] m-0">{errorMsg}</p>
            </div>
          </section>
        )}

        {result && (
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
                    {result.displayName}
                  </h2>
                  <div className="text-xs text-[#C7BDB4]">{result.course}</div>
                </div>
              </div>

              <VerifiedSealBadge />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
              <div className="rounded-xl border border-white/[0.08] bg-[#0B0A09] p-3">
                <div className="font-display text-lg font-bold text-[#F6F1EB]">
                  {result.score !== null ? `${result.score}%` : 'Passed'}
                </div>
                <div className="text-[11px] text-[#9A9189]">Assessment Score</div>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#0B0A09] p-3">
                <div className="font-display text-lg font-bold text-[#F6F1EB]">{result.course}</div>
                <div className="text-[11px] text-[#9A9189]">Course</div>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#0B0A09] p-3">
                <div className="font-display text-lg font-bold text-[#F6F1EB]">
                  {new Date(result.issuedAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </div>
                <div className="text-[11px] text-[#9A9189]">Issued</div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="font-mono-tech text-xs text-[#FFD09B] break-all">
                Verification Code: {result.verificationCode}
              </div>
              <QrVerificationMatrix seed={result.verificationCode} size={84} />
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-[#100E0C] px-4 py-3 text-xs text-[#C7BDB4] flex flex-wrap items-center justify-between gap-3">
              <span>
                Certifies unaided, monitored performance on Crucible tasks only. Does not claim university credit or third-party endorsement.
              </span>
              <button
                type="button"
                onClick={handleDownloadPdf}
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
