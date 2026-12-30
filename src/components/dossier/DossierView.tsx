import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  Flame,
  FolderKanban,
  LockKeyhole,
  Play,
  Share2,
  ShieldCheck,
  Terminal,
  Timer,
  X,
  Zap,
} from 'lucide-react';
import { api } from '../../api/client.ts';
import { ASSESSMENT_FEE_DISPLAY, ASSESSMENT_PRICE_USD } from '../../data/courses/courseStructure.ts';
import { MONITORED_ASSESSMENT } from '../../data/courses/pythonCourse.ts';
import type { CrucibleSnapshot } from '../../state/crucibleModel.ts';
import type {
  CrucibleProfileState,
  PaymentReceipt,
  ProjectFile,
  RunExecutionResult,
} from '../../types/curriculum.ts';
import { downloadCertificatePdf } from '../../utils/certificatePdf.ts';
import {
  CertificateFlameMedallion,
  CrucibleLogo,
  QrVerificationMatrix,
  VerifiedSealBadge,
} from '../common/ForgeArtwork.tsx';
import { CodeEditor } from '../workbench/CodeEditor.tsx';

interface DossierViewProps {
  snapshot: CrucibleSnapshot;
  paymentReceipt?: PaymentReceipt | null;
  onProfileUpdate: (profile: CrucibleProfileState) => void;
  onUpdateProfile: (patch: Record<string, unknown>) => Promise<void>;
  onOpenLesson: (itemId: string) => void;
  onOpenVerify?: (slug: string) => void;
}

const CERTIFICATE_SKILLS = ['Variables', 'Decisions', 'Lists', 'Loops', 'Dictionaries', 'Functions'];

export function DossierView({
  snapshot,
  paymentReceipt,
  onProfileUpdate,
  onUpdateProfile,
  onOpenLesson,
  onOpenVerify,
}: DossierViewProps) {
  const [recipientName, setRecipientName] = useState(snapshot.learner.fullName);
  const [copiedBadge, setCopiedBadge] = useState(false);
  const [downloadedPdf, setDownloadedPdf] = useState(false);
  const [showTechDetails, setShowTechDetails] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Card •••• 4242 (One-Time)');

  // Monitored Assessment Runner
  const [examActive, setExamActive] = useState(false);
  const [examSecondsLeft, setExamSecondsLeft] = useState(60 * 60);
  const [examFiles, setExamFiles] = useState<ProjectFile[]>(() =>
    MONITORED_ASSESSMENT.files.map((f) => ({ ...f }))
  );
  const [activeExamFileIdx, setActiveExamFileIdx] = useState(0);
  const [examResult, setExamResult] = useState<RunExecutionResult | null>(null);
  const [examSubmitting, setExamSubmitting] = useState(false);
  const [payingFee, setPayingFee] = useState(false);

  useEffect(() => {
    setRecipientName(snapshot.learner.fullName);
  }, [snapshot.learner.fullName]);

  useEffect(() => {
    if (!examActive) return;
    const t = setInterval(() => {
      setExamSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [examActive]);

  const cert = snapshot.certificate;
  const formattedDate = cert
    ? new Date(cert.issuedAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Pending completion';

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
        snapshot.assessmentStatus === 'passed'
          ? 'Passed'
          : snapshot.assessmentStatus === 'ready'
          ? snapshot.assessmentPaid
            ? 'Ready to start'
            : 'Unlocked (paid step)'
          : 'Locked',
      done: snapshot.assessmentStatus === 'passed',
      active: snapshot.assessmentStatus === 'ready',
    },
    {
      label: '4. Verified Certificate',
      detail: cert ? `Issued (${cert.scorePct}%)` : 'Locked',
      done: Boolean(cert),
      active: false,
    },
  ];

  async function handleUnlockAssessmentFee() {
    setPayingFee(true);
    try {
      const res = await api.checkoutAssessment(paymentMethod);
      onProfileUpdate(res.profile);
      setCheckoutOpen(false);
    } finally {
      setPayingFee(false);
    }
  }

  async function handleSubmitExam() {
    setExamSubmitting(true);
    try {
      const completionSeconds = 60 * 60 - examSecondsLeft;
      const res = await api.submitAssessment({ files: examFiles, completionSeconds });
      setExamResult(res.execution);
      onProfileUpdate(res.profile);
      if (res.execution.ok) {
        setExamActive(false);
      }
    } finally {
      setExamSubmitting(false);
    }
  }

  function handleDownloadPdf() {
    if (!cert) return;
    const cleanName = recipientName.trim() || snapshot.learner.fullName;
    if (cleanName !== snapshot.learner.fullName) {
      onUpdateProfile({ fullName: cleanName }).catch(() => {});
    }
    downloadCertificatePdf(cert, { recipientName: cleanName });
    setDownloadedPdf(true);
    setTimeout(() => setDownloadedPdf(false), 2400);
  }

  function handleCopyBadge() {
    if (!cert) return;
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://crucible.dev';
    const text = `I passed the Crucible Python Basics Monitored Assessment (${cert.scorePct}%) · ${origin}/verify/${cert.slug}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedBadge(true);
    setTimeout(() => setCopiedBadge(false), 2000);
  }

  const allExamFiles: ProjectFile[] = [
    ...examFiles,
    {
      path: MONITORED_ASSESSMENT.visibleTestFilePath,
      language: 'python',
      role: 'test',
      readOnly: true,
      content: MONITORED_ASSESSMENT.visibleTests,
    },
  ];
  const currentExamFile = allExamFiles[activeExamFileIdx] || allExamFiles[0];

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6 pb-10">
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

          {/* Clear 4-Step Unlock Journey */}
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
              <strong className="text-[#F6F1EB]">Honest verification:</strong> This certificate proves unaided, monitored performance on Crucible tasks only. It does not claim employer recognition or academic credit.
            </span>
            <span className="font-mono-tech text-[#FFB347]">{ASSESSMENT_FEE_DISPLAY}</span>
          </div>
        </section>

        {/* Monitored Exam Active View */}
        {examActive && snapshot.assessmentStatus === 'ready' && snapshot.assessmentPaid && (
          <section className="forge-card-glow p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF8A2B]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Monitored Assessment In Progress (Unaided · Zero Hints)</span>
                </div>
                <h2 className="font-display text-xl font-bold text-[#F6F1EB]">
                  Python Basics Final Assessment
                </h2>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A18]/45 bg-[#1B130E] px-3 py-1.5 font-mono-tech text-xs font-bold text-[#FFB347]">
                  <Timer className="w-3.5 h-3.5" />
                  {String(Math.floor(examSecondsLeft / 60)).padStart(2, '0')}:
                  {String(examSecondsLeft % 60).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => setExamActive(false)}
                  className="px-3 py-1.5 rounded-xl border border-white/[0.1] text-xs font-semibold text-[#C7BDB4] hover:text-white cursor-pointer"
                >
                  Pause View
                </button>
                <button
                  type="button"
                  disabled={examSubmitting}
                  onClick={handleSubmitExam}
                  className="ember-button inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{examSubmitting ? 'Grading...' : 'Submit Assessment'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-5 rounded-2xl border border-white/[0.08] bg-[#100E0C] p-4 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#FF8A2B]">
                  Assessment Tasks
                </div>
                <p className="text-xs sm:text-sm text-[#E7DFD7] leading-relaxed">
                  {MONITORED_ASSESSMENT.objective}
                </p>
                <ol className="space-y-2 text-xs text-[#C7BDB4]">
                  {MONITORED_ASSESSMENT.instructions.map((ins, i) => (
                    <li key={i} className="rounded-xl border border-white/[0.06] bg-[#151210] px-3 py-2">
                      {i + 1}. {ins}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="lg:col-span-7 space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {allExamFiles.map((f, idx) => (
                    <button
                      key={f.path}
                      type="button"
                      onClick={() => setActiveExamFileIdx(idx)}
                      className={`px-3 py-1.5 rounded-lg border font-mono-tech text-xs cursor-pointer ${
                        activeExamFileIdx === idx
                          ? 'border-[#FF7A18]/60 bg-[#FF6A00]/20 text-[#FFD09B]'
                          : 'border-white/[0.08] bg-[#12100E] text-[#B8AEA5]'
                      }`}
                    >
                      {f.path}
                    </button>
                  ))}
                </div>

                <div className="h-[320px]">
                  <CodeEditor
                    value={currentExamFile.content}
                    readOnly={Boolean(currentExamFile.readOnly)}
                    fileName={currentExamFile.path}
                    language="python"
                    onChange={(next) => {
                      if (currentExamFile.readOnly) return;
                      setExamFiles((prev) =>
                        prev.map((f) => (f.path === currentExamFile.path ? { ...f, content: next } : f))
                      );
                    }}
                  />
                </div>

                {examResult && (
                  <div
                    className={`rounded-xl border p-3.5 text-xs space-y-1.5 ${
                      examResult.ok
                        ? 'border-[#34D399]/40 bg-[#064E3B]/30 text-[#D1FAE5]'
                        : 'border-[#F59E0B]/40 bg-[#451A03]/35 text-[#FDE68A]'
                    }`}
                  >
                    <div className="inline-flex items-center gap-1.5 font-bold">
                      <Terminal className="w-3.5 h-3.5" />
                      <span>
                        {examResult.passedCount}/{examResult.totalCount} tests passed
                      </span>
                    </div>
                    <p className="m-0">{examResult.friendlyFeedback}</p>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Main Celebration + Obsidian Certificate Display */}
        {!examActive && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* LEFT: Status & Telemetry Panel */}
            <div className="lg:col-span-5 forge-card p-6 flex flex-col justify-between gap-5 text-center">
              <div className="flex flex-col items-center space-y-3">
                <CertificateFlameMedallion className="w-28 h-28" />

                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF8A2B]">
                  {cert ? 'MONITORED ASSESSMENT PASSED' : 'CERTIFICATE LOCKED UNTIL COURSE COMPLETE'}
                </div>

                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F6F1EB] leading-tight">
                  {cert ? (
                    <>
                      Achievement <span className="text-[#FF8A2B]">Complete</span>
                    </>
                  ) : snapshot.assessmentStatus === 'ready' ? (
                    'Ready for Assessment'
                  ) : (
                    'Finish Your Python Path'
                  )}
                </h2>

                <p className="text-xs sm:text-sm text-[#C7BDB4] max-w-xs leading-relaxed">
                  {cert
                    ? `${snapshot.courseTitle} earned after passing the unaided monitored assessment.`
                    : snapshot.assessmentStatus === 'ready'
                    ? 'You finished all 48 lessons and 3 projects! Start your monitored assessment to verify your Python skills.'
                    : `Complete ${Math.max(0, snapshot.lessonsTotal - snapshot.lessonsCompleted)} more lessons and ${Math.max(0, snapshot.projectsTotal - snapshot.projectsCompleted)} projects to unlock the monitored assessment.`}
                </p>

                <div className="inline-flex items-center gap-2 rounded-full border border-[#FF7A18]/45 bg-[#FF6A00]/15 px-4 py-1.5 text-sm font-bold text-[#FFB347]">
                  <Zap className="w-4 h-4 fill-current text-[#FF7A18]" />
                  <span>{snapshot.xp.toLocaleString()} Total XP</span>
                </div>
              </div>

              {/* 3 Stat Tiles synced strictly with shared Snapshot */}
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
                  <div className="text-[11px] text-[#A89E96]">
                    {cert ? 'exam score' : 'course'}
                  </div>
                </div>
              </div>

              {/* Next Step Action CTA */}
              {snapshot.assessmentStatus === 'locked' && (
                <button
                  type="button"
                  onClick={() => onOpenLesson(snapshot.currentItemId)}
                  className="ember-button w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold cursor-pointer"
                >
                  <span>Continue Course</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              {snapshot.assessmentStatus === 'ready' && !snapshot.assessmentPaid && (
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                  className="ember-button w-full py-3 rounded-xl text-sm font-bold cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Pay &amp; Unlock Monitored Assessment ({ASSESSMENT_PRICE_USD})</span>
                </button>
              )}

              {snapshot.assessmentStatus === 'ready' && snapshot.assessmentPaid && (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setExamActive(true)}
                    className="ember-button w-full py-3 rounded-xl text-sm font-bold cursor-pointer"
                  >
                    Start 60-Min Monitored Assessment →
                  </button>
                  {paymentReceipt && (
                    <div className="text-[11px] text-[#A7F3D0] font-mono-tech">
                      Receipt {paymentReceipt.receiptId} · Paid {paymentReceipt.amountUsd}
                    </div>
                  )}
                </div>
              )}

              {cert && (
                <div className="text-left text-xs space-y-1.5">
                  <label htmlFor="cert-recipient-name" className="block text-[11px] font-medium text-[#B8AEA5]">
                    Learner Name Printed on Certificate &amp; PDF
                  </label>
                  <input
                    id="cert-recipient-name"
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Your Full Name"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#0B0A09] border border-white/[0.1] focus:border-[#FF7A18] text-[#F6F1EB] text-xs outline-none"
                  />
                </div>
              )}
            </div>

            {/* RIGHT: Preserved Obsidian & Molten Gold Certificate Card */}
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
                        <span>Monitored unaided assessment passed · {cert.scorePct}%</span>
                      </>
                    ) : (
                      <>
                        <LockKeyhole className="w-4 h-4 text-[#FF8A2B]" />
                        <span>
                          Requires 48 lessons + 3 projects + passed monitored assessment
                        </span>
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
                      <div className="text-xs text-[#9A9189]">@{snapshot.learner.handle}</div>
                    </div>

                    <div className="flex flex-wrap gap-6 text-xs">
                      <div>
                        <div className="text-[#8A817A]">Completed</div>
                        <div className="font-medium text-[#E7DFD7]">{formattedDate}</div>
                      </div>
                      <div>
                        <div className="text-[#8A817A]">Certificate ID</div>
                        <div className="font-mono-tech text-[#FFD09B] truncate max-w-[180px]">
                          {cert ? cert.slug : 'locked-until-pass'}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <QrVerificationMatrix
                      seed={cert ? `${cert.slug}:${cert.signatureSha256}` : 'crucible-preview'}
                      size={78}
                    />
                    <VerifiedSealBadge />
                  </div>
                </div>
              </div>

              {/* Action Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={!cert}
                    onClick={handleDownloadPdf}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold ${
                      cert
                        ? 'ember-button cursor-pointer'
                        : 'border border-white/[0.08] bg-[#141210] text-[#78716C] cursor-not-allowed'
                    }`}
                  >
                    {downloadedPdf ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                    <span>
                      {cert
                        ? downloadedPdf
                          ? 'PDF Downloaded'
                          : 'Download PDF Certificate'
                        : 'Unlock After Passing Exam'}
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
                    <span>Verification Hash</span>
                  </button>
                )}
              </div>

              {cert && showTechDetails && (
                <div className="p-3.5 rounded-2xl bg-[#0D0B0A] border border-white/[0.08] font-mono-tech text-[11px] space-y-2 text-[#C7BDB4]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[#FFB347] truncate">
                      {typeof window !== 'undefined' ? window.location.origin : 'https://crucible.dev'}/verify/{cert.slug}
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
                  <div className="break-all text-[#8A817A]">
                    SHA-256: {cert.signatureSha256}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Assessment Checkout Modal */}
        {checkoutOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="checkout-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          >
            <div className="w-full max-w-md forge-card-glow p-6 space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] pb-3">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF8A2B]">
                    One-Time Credential Fee
                  </div>
                  <h2 id="checkout-modal-title" className="font-display text-lg font-bold text-[#F6F1EB]">
                    Unlock Monitored Assessment
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(false)}
                  aria-label="Close checkout"
                  className="text-[#9A9189] hover:text-white cursor-pointer p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#0B0A09] p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#C7BDB4]">Python Basics Monitored Assessment (60 min)</span>
                  <span className="font-bold text-[#F6F1EB]">{ASSESSMENT_PRICE_USD}.00</span>
                </div>
                <div className="flex justify-between text-[#9A9189]">
                  <span>Verified PDF + Public Verification URL</span>
                  <span>Included</span>
                </div>
                <div className="border-t border-white/[0.08] pt-2 flex justify-between text-sm font-bold text-[#FFB347]">
                  <span>Total (One-Time · No Subscription)</span>
                  <span>{ASSESSMENT_PRICE_USD}.00 USD</span>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="font-semibold text-[#E7DFD7]">Payment Method (Local Sandbox)</div>
                {[
                  'Card •••• 4242 (One-Time)',
                  'College Bursar Voucher (Approved)',
                ].map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-left flex items-center justify-between cursor-pointer ${
                      paymentMethod === method
                        ? 'border-[#FF7A18] bg-[#21150E] text-[#F6F1EB]'
                        : 'border-white/[0.08] bg-[#12100E] text-[#B8AEA5]'
                    }`}
                  >
                    <span>{method}</span>
                    {paymentMethod === method && <Check className="w-4 h-4 text-[#FF8A2B]" />}
                  </button>
                ))}
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(false)}
                  className="flex-1 rounded-xl border border-white/[0.12] py-2.5 text-xs font-semibold text-[#C7BDB4] hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={payingFee}
                  onClick={handleUnlockAssessmentFee}
                  className="flex-2 ember-button px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                >
                  {payingFee
                    ? 'Processing...'
                    : `Confirm Payment (${ASSESSMENT_PRICE_USD})`}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
