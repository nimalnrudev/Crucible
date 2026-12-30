import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Flame,
  FolderKanban,
  LockKeyhole,
  Share2,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { ASSESSMENT_FEE_DISPLAY } from '../../data/courses/courseStructure.ts';
import { toAppFullUrl } from '../../lib/routing.ts';
import type { CrucibleSnapshot } from '../../state/crucibleModel.ts';
import { downloadCertificatePdf } from '../../utils/certificatePdf.ts';
import {
  CertificateFlameMedallion,
  CrucibleLogo,
  QrVerificationMatrix,
  VerifiedSealBadge,
} from '../common/ForgeArtwork.tsx';

interface DossierViewProps {
  snapshot: CrucibleSnapshot;
  isDemoMode: boolean;
  onUpdateDisplayName: (displayName: string) => Promise<void>;
  onOpenLesson: (itemId: string) => void;
  onOpenVerify?: (slug: string) => void;
}

const CERTIFICATE_SKILLS = ['Variables', 'Decisions', 'Lists', 'Loops', 'Dictionaries', 'Functions'];

export function DossierView({
  snapshot,
  isDemoMode,
  onUpdateDisplayName,
  onOpenLesson,
  onOpenVerify,
}: DossierViewProps) {
  const [recipientName, setRecipientName] = useState(snapshot.learner.fullName);
  const [copiedBadge, setCopiedBadge] = useState(false);
  const [downloadedPdf, setDownloadedPdf] = useState(false);
  const [showTechDetails, setShowTechDetails] = useState(false);

  useEffect(() => {
    setRecipientName(snapshot.learner.fullName);
  }, [snapshot.learner.fullName]);

  const cert = snapshot.certificate;
  const formattedDate = cert
    ? new Date(cert.issuedAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Issued after monitored assessment';

  const journeySteps = [
    {
      label: '1. 48 Lessons',
      detail: `${snapshot.lessonsCompleted}/${snapshot.lessonsTotal} complete`,
      done: snapshot.lessonsCompleted >= snapshot.lessonsTotal,
      active: snapshot.lessonsCompleted < snapshot.lessonsTotal,
    },
    {
      label: '2. 3 Major Projects',
      detail: `${snapshot.projectsCompleted}/${snapshot.projectsTotal} built`,
      done: snapshot.projectsCompleted >= snapshot.projectsTotal,
      active:
        snapshot.lessonsCompleted >= snapshot.lessonsTotal &&
        snapshot.projectsCompleted < snapshot.projectsTotal,
    },
    {
      label: '3. Monitored Assessment',
      detail:
        cert
          ? 'Passed'
          : snapshot.allCourseWorkDone
          ? 'Eligible (server-graded)'
          : 'Locked',
      done: Boolean(cert),
      active: snapshot.allCourseWorkDone && !cert,
    },
    {
      label: '4. Verified Certificate',
      detail: cert ? `Issued (${cert.scorePct}%)` : 'Locked',
      done: Boolean(cert),
      active: false,
    },
  ];

  function handleDownloadPdf() {
    if (!cert) return;
    const cleanName = recipientName.trim() || snapshot.learner.fullName;
    if (!isDemoMode && cleanName !== snapshot.learner.fullName) {
      onUpdateDisplayName(cleanName).catch(() => {});
    }
    downloadCertificatePdf(cert, { recipientName: cleanName });
    setDownloadedPdf(true);
    setTimeout(() => setDownloadedPdf(false), 2400);
  }

  function handleCopyBadge() {
    if (!cert) return;
    const verifyUrl = toAppFullUrl(`/verify/${encodeURIComponent(cert.slug)}`);
    const text = `I passed the Crucible Python Basics Monitored Assessment (${cert.scorePct}%) · ${verifyUrl}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedBadge(true);
    setTimeout(() => setCopiedBadge(false), 2000);
  }

  return (
    <div className="flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6 pb-20 md:pb-10">
        {/* Top Journey Header */}
        <section className="forge-card p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF8A2B]">
                <Award className="w-4 h-4" />
                <span>Verified Certificate Path · {snapshot.courseTitle}</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F6F1EB]">
                Certificates &amp; Monitored Assessment
              </h1>
              <p className="text-sm text-[#C7BDB4] max-w-2xl leading-relaxed">
                {snapshot.freePromise}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A18]/35 bg-[#191411] px-3.5 py-1.5 text-xs font-bold text-[#FFB347]">
                <Zap className="w-3.5 h-3.5 fill-current text-[#FF7A18]" />
                {snapshot.xp.toLocaleString()} XP
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#141210] px-3.5 py-1.5 text-xs font-semibold text-[#F6F1EB]">
                <Flame className="w-3.5 h-3.5 text-[#FF7518]" />
                {snapshot.streakDays}d streak
              </span>
            </div>
          </div>

          {/* 4-Step Unlock Journey */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {journeySteps.map((step) => (
              <div
                key={step.label}
                className={`rounded-2xl border p-3.5 space-y-1 ${
                  step.done
                    ? 'border-[#34D399]/40 bg-[#064E3B]/25'
                    : step.active
                    ? 'border-[#FF7A18]/55 bg-[#21150E]'
                    : 'border-white/[0.08] bg-[#12100E]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="text-[#F6F1EB]">{step.label}</span>
                  {step.done ? (
                    <Check className="w-4 h-4 text-[#34D399]" />
                  ) : step.active ? (
                    <Flame className="w-4 h-4 text-[#FF8A2B]" />
                  ) : (
                    <LockKeyhole className="w-4 h-4 text-[#8A817A]" />
                  )}
                </div>
                <div className="text-xs text-[#C7BDB4]">{step.detail}</div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-[#100E0C] px-4 py-2.5 text-xs text-[#B8AEA5] flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong className="text-[#F6F1EB]">Honest verification:</strong> Certificates prove unaided, monitored performance on Crucible tasks only and are issued strictly server-side after assessment grading.
            </span>
            <span className="font-mono-tech text-[#FFB347]">{ASSESSMENT_FEE_DISPLAY}</span>
          </div>
        </section>

        {/* Status & Obsidian Certificate Preview / Verified Award */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 forge-card p-6 flex flex-col justify-between gap-5 text-center">
            <div className="flex flex-col items-center space-y-3">
              <CertificateFlameMedallion className="w-28 h-28" />

              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF8A2B]">
                {cert
                  ? 'VERIFIED SERVER RECORD'
                  : snapshot.allCourseWorkDone
                  ? 'COURSEWORK COMPLETE · ASSESSMENT PENDING'
                  : 'CERTIFICATE LOCKED UNTIL COURSE COMPLETE'}
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F6F1EB] leading-tight">
                {cert ? (
                  <>
                    Achievement <span className="text-[#FF8A2B]">Complete</span>
                  </>
                ) : snapshot.allCourseWorkDone ? (
                  'Eligible for Assessment'
                ) : (
                  'Finish Your Python Path'
                )}
              </h2>

              <p className="text-xs sm:text-sm text-[#C7BDB4] max-w-xs leading-relaxed">
                {cert
                  ? `${snapshot.courseTitle} credential verified in Supabase for ${snapshot.learner.fullName}.`
                  : snapshot.allCourseWorkDone
                  ? 'You completed all 48 lessons and 3 major projects. Monitored assessment grading & certificate issuance happen server-side (Edge Function) — there is no client-side minting.'
                  : `Complete ${Math.max(0, snapshot.lessonsTotal - snapshot.lessonsCompleted)} more lessons and ${Math.max(0, snapshot.projectsTotal - snapshot.projectsCompleted)} projects to unlock monitored assessment eligibility.`}
              </p>

              <div className="inline-flex items-center gap-2 rounded-full border border-[#FF7A18]/45 bg-[#FF6A00]/15 px-4 py-1.5 text-sm font-bold text-[#FFB347]">
                <Zap className="w-4 h-4 fill-current text-[#FF7A18]" />
                <span>{snapshot.xp.toLocaleString()} Total XP</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-2xl border border-white/[0.07] bg-[#0B0A09] p-3 space-y-1">
                <Flame className="w-4 h-4 text-[#FF8A2B] mx-auto" />
                <div className="font-display text-lg font-bold text-[#F6F1EB]">
                  {snapshot.lessonsCompleted}/{snapshot.lessonsTotal}
                </div>
                <div className="text-[11px] text-[#A89E96]">lessons</div>
              </div>
              <div className="rounded-2xl border border-white/[0.07] bg-[#0B0A09] p-3 space-y-1">
                <FolderKanban className="w-4 h-4 text-[#FFB347] mx-auto" />
                <div className="font-display text-lg font-bold text-[#F6F1EB]">
                  {snapshot.projectsCompleted}/{snapshot.projectsTotal}
                </div>
                <div className="text-[11px] text-[#A89E96]">projects</div>
              </div>
              <div className="rounded-2xl border border-white/[0.07] bg-[#0B0A09] p-3 space-y-1">
                <ShieldCheck className="w-4 h-4 text-[#34D399] mx-auto" />
                <div className="font-display text-lg font-bold text-[#F6F1EB]">
                  {cert ? `${cert.scorePct}%` : `${snapshot.overallProgressPct}%`}
                </div>
                <div className="text-[11px] text-[#A89E96]">{cert ? 'exam score' : 'course'}</div>
              </div>
            </div>

            {!snapshot.allCourseWorkDone && (
              <button
                type="button"
                onClick={() => onOpenLesson(snapshot.currentItemId)}
                className="ember-button w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold cursor-pointer"
              >
                <span>Continue Course</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {snapshot.allCourseWorkDone && !cert && (
              <div className="rounded-xl border border-[#FF7A18]/35 bg-[#1B130E] px-4 py-3 text-xs text-[#FFD09B] leading-relaxed">
                Monitored exam scoring is enforced server-side. Once your assessment is graded, your verified certificate appears here automatically.
              </div>
            )}

            {cert && (
              <div className="text-left text-xs space-y-1.5">
                <label htmlFor="cert-recipient-name" className="block text-[11px] font-medium text-[#B8AEA5]">
                  Learner Name Printed on PDF
                </label>
                <input
                  id="cert-recipient-name"
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Your Display Name"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0B0A09] border border-white/[0.1] focus:border-[#FF7A18] text-[#F6F1EB] text-xs outline-none"
                />
              </div>
            )}
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between gap-4">
            <div className="forge-card-glow p-6 sm:p-8 flex flex-col justify-between gap-6 flex-1 overflow-hidden">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <CrucibleLogo className="w-6 h-6" />
                  <span className="font-display text-base font-bold text-[#F6F1EB]">
                    Crucible<span className="text-[#FF7A18]">.</span>
                  </span>
                </div>
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#A89E96]">
                  {cert ? 'Certificate of Completion' : 'Certificate Preview'}
                </span>
              </div>

              <div className="space-y-3">
                <div className="font-serif text-lg italic text-[#FF9A3C]">
                  {cert ? 'Verified' : 'Preview (Locked)'}
                </div>
                <h3 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#F6F1EB] leading-tight">
                  {snapshot.courseTitle}
                </h3>
                <div className="flex items-center gap-1.5 text-xs text-[#C7BDB4]">
                  {cert ? (
                    <>
                      <ShieldCheck className="w-4 h-4 text-[#FF8A2B]" />
                      <span>Monitored assessment verified · {cert.scorePct}%</span>
                    </>
                  ) : (
                    <>
                      <LockKeyhole className="w-4 h-4 text-[#FF8A2B]" />
                      <span>Requires 48 lessons + 3 projects + server-graded monitored assessment</span>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {CERTIFICATE_SKILLS.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-[#FF7A18]/28 bg-[#1A130E] px-2.5 py-1 text-[11px] font-medium text-[#FFD09B]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-end justify-between gap-5">
                <div className="space-y-2.5 min-w-0">
                  <div>
                    <div className="text-[10px] font-mono-tech uppercase tracking-[0.16em] text-[#8A817A]">
                      Awarded To
                    </div>
                    <div className="font-display text-lg font-bold text-[#F6F1EB] truncate">
                      {recipientName.trim() || snapshot.learner.fullName}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-6 text-xs">
                    <div>
                      <div className="text-[#8A817A]">Issued</div>
                      <div className="font-medium text-[#E7DFD7]">{formattedDate}</div>
                    </div>
                    <div>
                      <div className="text-[#8A817A]">Verification Code</div>
                      <div className="font-mono-tech text-[#FFD09B] truncate max-w-[180px]">
                        {cert ? cert.slug : 'locked-until-issued'}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <QrVerificationMatrix seed={cert ? cert.slug : 'crucible-preview'} size={78} />
                  <VerifiedSealBadge />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={!cert}
                  onClick={handleDownloadPdf}
                  className={`w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold ${
                    cert
                      ? 'ember-button cursor-pointer'
                      : 'border border-white/[0.1] bg-[#141210] text-[#A89E96] cursor-not-allowed'
                  }`}
                >
                  {downloadedPdf ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                  <span>
                    {cert
                      ? downloadedPdf
                        ? 'PDF Downloaded'
                        : 'Download PDF Certificate'
                      : 'Unlock After Server Grading'}
                  </span>
                </button>

                {cert && (
                  <button
                    type="button"
                    onClick={handleCopyBadge}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/[0.1] bg-[#161311] text-[#F6F1EB] text-xs font-semibold cursor-pointer hover:border-[#FF7A18]/50"
                  >
                    {copiedBadge ? (
                      <Check className="w-4 h-4 text-[#FFB347]" />
                    ) : (
                      <Share2 className="w-4 h-4 text-[#FF8A2B]" />
                    )}
                    <span>{copiedBadge ? 'Verification Link Copied' : 'Share Verification'}</span>
                  </button>
                )}
              </div>

              {cert && (
                <button
                  type="button"
                  onClick={() => setShowTechDetails((v) => !v)}
                  className="flex items-center gap-1 text-xs text-[#C7BDB4] hover:text-white cursor-pointer"
                >
                  {showTechDetails ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                  <span>Verification Details</span>
                </button>
              )}
            </div>

            {cert && showTechDetails && (
              <div className="p-3.5 rounded-2xl bg-[#0D0B0A] border border-white/[0.08] font-mono-tech text-[11px] space-y-2 text-[#C7BDB4]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[#FFB347] truncate">
                    {toAppFullUrl(`/verify/${encodeURIComponent(cert.slug)}`)}
                  </span>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={handleCopyBadge}
                      className="inline-flex items-center gap-1 text-[10px] text-[#9A9189] hover:text-white cursor-pointer"
                    >
                      <Copy className="w-3 h-3" /> Copy
                    </button>
                    {onOpenVerify && (
                      <button
                        type="button"
                        onClick={() => onOpenVerify(cert.slug)}
                        className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#FFB347] hover:underline cursor-pointer"
                      >
                        <ExternalLink className="w-3 h-3" /> Open Verify Page
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
