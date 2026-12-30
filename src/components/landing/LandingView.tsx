import { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Clock3,
  Flame,
  FolderKanban,
  Lightbulb,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';
import {
  ASSESSMENT_PRICE_USD,
  CAPSTONE_OPTIONS,
  CRUCIBLE_MOTTO,
  FREE_LEARNING_PROMISE,
  ITEM_INDEX_MAP,
  PYTHON_PROJECTS,
  PYTHON_UNITS,
} from '../../data/courses/catalog.ts';
import type { LearnerIdentity } from '../../types/curriculum.ts';
import { CrucibleLogo, HeroCauldronIllustration, LessonAnalogyVisual } from '../common/ForgeArtwork.tsx';

interface LandingViewProps {
  authenticatedLearner: LearnerIdentity | null;
  onGoAcademy: () => void;
  onGoLogin: () => void;
  onGoSignup: () => void;
  onDemoLogin: () => Promise<void>;
  onGoVerify: (slug?: string) => void;
  onGoPrivacy: () => void;
  onGoTerms: () => void;
}

export function LandingView({
  authenticatedLearner,
  onGoAcademy,
  onGoLogin,
  onGoSignup,
  onDemoLogin,
  onGoVerify,
  onGoPrivacy,
  onGoTerms,
}: LandingViewProps) {
  const [expandedUnit, setExpandedUnit] = useState<number>(1);
  const [heroTab, setHeroTab] = useState<'analogy' | 'code'>('analogy');
  const [verifySlugInput, setVerifySlugInput] = useState('');
  const [demoBusy, setDemoBusy] = useState(false);

  async function handleDemoClick() {
    setDemoBusy(true);
    try {
      await onDemoLogin();
    } finally {
      setDemoBusy(false);
    }
  }

  function handleVerifySubmit(e: React.FormEvent) {
    e.preventDefault();
    onGoVerify(verifySlugInput.trim() || undefined);
  }

  return (
    <div className="h-screen w-full overflow-y-auto overflow-x-hidden app-frame text-[#F6F1EB]">
      {/* Sticky Obsidian Header */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#0B0A09]/92 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <CrucibleLogo className="w-8 h-8 shrink-0" />
            <div className="min-w-0">
              <div className="font-display text-base font-bold tracking-tight text-[#F6F1EB]">
                Crucible<span className="text-[#FF7A18]">.</span>
              </div>
              <div className="text-[10px] leading-tight text-[#C7BDB4] max-w-[165px] sm:max-w-none">
                {CRUCIBLE_MOTTO}
              </div>
            </div>
          </div>

          <nav aria-label="Landing navigation" className="hidden md:flex items-center gap-6 text-xs font-medium text-[#C7BDB4]">
            <a href="#how-it-works" className="hover:text-[#F6F1EB] transition-colors">How It Works</a>
            <a href="#curriculum" className="hover:text-[#F6F1EB] transition-colors">Curriculum</a>
            <a href="#pricing" className="hover:text-[#F6F1EB] transition-colors">Pricing</a>
            <button
              type="button"
              onClick={() => onGoVerify()}
              className="hover:text-[#F6F1EB] transition-colors cursor-pointer"
            >
              Verify Certificate
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {authenticatedLearner ? (
              <button
                type="button"
                onClick={onGoAcademy}
                className="ember-button inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer"
              >
                <span>Open Academy</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onGoLogin}
                  className="rounded-xl border border-white/[0.12] bg-[#141210] px-3.5 py-2 text-xs font-semibold text-[#F6F1EB] hover:border-[#FF7A18]/50 cursor-pointer"
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={onGoSignup}
                  className="ember-button inline-flex items-center gap-1.5 rounded-xl px-3.5 sm:px-4 py-2 text-xs font-bold cursor-pointer"
                >
                  <span>Start Free</span>
                  <ArrowRight className="w-3.5 h-3.5 hidden sm:inline" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-16 px-4 py-10 sm:px-6 lg:py-14">
        {/* HERO SECTION */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FF7A18]/35 bg-[#FF6A00]/12 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#FFB347]">
              <Flame className="w-3.5 h-3.5 fill-current text-[#FF7A18]" />
              <span>Python Basics · Built for Complete Beginners</span>
            </div>

            <div className="space-y-4">
              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#F6F1EB] leading-[1.1]">
                Learn Python from scratch.{' '}
                <span className="text-[#FF8A2B]">One tiny lesson at a time.</span>
              </h1>
              <p className="text-base sm:text-lg text-[#D6CEC6] leading-relaxed max-w-2xl">
                Designed like Duolingo for college beginners. Understand each idea through an everyday analogy first, predict what Python prints before typing code, build 3 real projects, and prove what you know without AI crutches.
              </p>
            </div>

            <div className="rounded-2xl border border-[#FF7A18]/25 bg-[#15100C] px-4 py-3 text-sm text-[#FFD09B] flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 shrink-0 text-[#FF8A2B]" />
              <span>{FREE_LEARNING_PROMISE}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {authenticatedLearner ? (
                <button
                  type="button"
                  onClick={onGoAcademy}
                  className="ember-button inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold cursor-pointer"
                >
                  <span>Continue as {authenticatedLearner.fullName.split(' ')[0]}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onGoSignup}
                    className="ember-button inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold cursor-pointer"
                  >
                    <span>Start Lesson 1 Free</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={demoBusy}
                    onClick={handleDemoClick}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/[0.14] bg-[#141210] px-5 py-3.5 text-sm font-semibold text-[#F6F1EB] hover:border-[#FF7A18]/60 cursor-pointer"
                  >
                    <Play className="w-4 h-4 text-[#FF8A2B] fill-current" />
                    <span>{demoBusy ? 'Opening Demo...' : 'Try Demo Preview'}</span>
                  </button>
                </>
              )}
              <a
                href="#curriculum"
                className="px-4 py-3 text-sm font-semibold text-[#C7BDB4] hover:text-white"
              >
                Explore 8-Unit Path ↓
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-[#B8AEA5]">
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#34D399]" /> 48 tiny lessons (3–5 min each)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#34D399]" /> 3 guided-to-capstone projects
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#34D399]" /> Zero setup in browser
              </span>
            </div>
          </div>

          {/* Right: Interactive Sample Lesson Preview */}
          <div className="lg:col-span-5">
            <div className="forge-card-glow p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF8A2B]">
                    Inside Lesson 1.1 · Beginner Mode
                  </div>
                  <h2 className="font-display text-lg font-bold text-[#F6F1EB]">A labelled box</h2>
                </div>
                <HeroCauldronIllustration className="w-12 h-12 shrink-0" />
              </div>

              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setHeroTab('analogy')}
                  className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                    heroTab === 'analogy'
                      ? 'ember-button border-transparent text-[#140B06]'
                      : 'border-white/[0.1] bg-[#12100E] text-[#C7BDB4]'
                  }`}
                >
                  1. Analogy First
                </button>
                <button
                  type="button"
                  onClick={() => setHeroTab('code')}
                  className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                    heroTab === 'code'
                      ? 'ember-button border-transparent text-[#140B06]'
                      : 'border-white/[0.1] bg-[#12100E] text-[#C7BDB4]'
                  }`}
                >
                  2. Safe Practice Box
                </button>
              </div>

              {heroTab === 'analogy' ? (
                <div className="rounded-2xl border border-white/[0.08] bg-[#0D0B0A] p-4 space-y-4">
                  <div className="flex justify-center">
                    <LessonAnalogyVisual kind="box" />
                  </div>
                  <p className="text-xs sm:text-sm text-[#E7DFD7] leading-relaxed m-0">
                    Think of a variable like a box with a name tag sticky-noted on the front. Put{' '}
                    <code className="px-1.5 py-0.5 rounded bg-[#181411] text-[#FFD09B] font-mono-tech">
                      "Nimal"
                    </code>{' '}
                    inside the{' '}
                    <code className="px-1.5 py-0.5 rounded bg-[#181411] text-[#FFD09B] font-mono-tech">
                      name
                    </code>{' '}
                    box — ask for <strong className="text-white">name</strong> later and Python hands back{' '}
                    <strong className="text-white">Nimal</strong>.
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl border border-white/[0.08] bg-[#0D0B0A] p-4 space-y-3">
                  <div className="font-mono-tech text-xs text-[#E7DFD7] space-y-1 bg-[#141210] rounded-xl p-3 border border-white/[0.06]">
                    <div className="text-[#8A817A]"># practice.py</div>
                    <div>
                      <span className="text-[#FFD09B]">name</span> = <span className="text-[#34D399]">"Nimal"</span>
                    </div>
                    <div>
                      <span className="text-[#FF8A2B]">print</span>(name)
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#34D399]/35 bg-[#064E3B]/25 p-3 text-xs space-y-1">
                    <div className="flex items-center gap-1.5 font-semibold text-[#A7F3D0]">
                      <Terminal className="w-3.5 h-3.5" />
                      <span>Output &amp; Feedback</span>
                    </div>
                    <div className="font-mono-tech text-[#D1FAE5]">Nimal</div>
                    <div className="text-[11px] text-[#6EE7B7]">
                      Exactly right! Stored text inside name and printed it without quotes.
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="space-y-6">
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-[#FF8A2B]">
              Beginner-First Pedagogy
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F6F1EB]">
              Why students with zero coding background actually finish
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: Lightbulb,
                title: '1. Analogy Before Jargon',
                body: 'Every concept begins with a visual, everyday picture first — never walls of vocabulary.',
              },
              {
                icon: BookOpen,
                title: '2. Predict & Build Puzzles',
                body: 'Guess the output of 2–3 lines first (with calm explanations on misses), then tap blocks into order.',
              },
              {
                icon: Zap,
                title: '3. Safe 1–3 Line Sandbox',
                body: 'Zero intimidating multi-file IDE clutter early on. Friendly feedback appears right below Run Code.',
              },
              {
                icon: RotateCcw,
                title: '4. Spaced Review + Projects',
                body: 'Practice only refreshes concepts you already learned before Studio projects and calm Unit 8 debugging.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="forge-card p-5 space-y-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FF7A18]/35 bg-[#FF6A00]/15 text-[#FFB347]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-base font-bold text-[#F6F1EB]">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-[#C7BDB4] leading-relaxed m-0">{item.body}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* FULL CURRICULUM EXPLORER */}
        <section id="curriculum" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[#FF8A2B]">
                Complete Course Map · 100% Free to Learn
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F6F1EB]">
                8 Units (48 Lessons) → 3 Projects → Assessment
              </h2>
            </div>
            <div className="text-xs text-[#B8AEA5]">Click any unit to preview its 6 tiny lessons</div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 space-y-2.5">
              {PYTHON_UNITS.map((unit) => {
                const isOpen = expandedUnit === unit.unitNumber;
                return (
                  <div
                    key={unit.unitNumber}
                    className={`rounded-2xl border transition-colors ${
                      isOpen
                        ? 'border-[#FF7A18]/50 bg-[#14110E]'
                        : 'border-white/[0.08] bg-[#100E0D]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedUnit(isOpen ? 0 : unit.unitNumber)}
                      className="w-full flex items-center justify-between gap-3 p-4 text-left cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs font-bold text-[#FFB347]">
                          <span>Unit {unit.unitNumber}</span>
                          <span className="text-[#8A817A]">· 6 lessons</span>
                        </div>
                        <div className="font-display text-base font-bold text-[#F6F1EB] mt-0.5">
                          {unit.title}
                        </div>
                        <div className="text-xs text-[#B8AEA5] mt-0.5">{unit.subtitle}</div>
                      </div>
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4 text-[#FFB347] shrink-0" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-[#8A817A] shrink-0" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="border-t border-white/[0.07] px-4 pb-4 pt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {unit.lessonIds.map((id) => {
                          const lesson = ITEM_INDEX_MAP[id];
                          if (!lesson) return null;
                          return (
                            <div
                              key={id}
                              className="rounded-xl border border-white/[0.06] bg-[#0B0A09] px-3 py-2 text-xs"
                            >
                              <div className="flex items-center justify-between text-[11px] text-[#FFB347]">
                                <span>
                                  {lesson.unitNumber}.{lesson.itemNumber}
                                </span>
                                <span className="inline-flex items-center gap-1 text-[#9A9189]">
                                  <Clock3 className="w-3 h-3" /> {lesson.estimatedMinutes}m
                                </span>
                              </div>
                              <div className="font-semibold text-[#F6F1EB] mt-0.5">{lesson.title}</div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* 3 Projects + Capstone Choices Summary */}
            <div className="lg:col-span-5 space-y-3">
              {PYTHON_PROJECTS.map((proj) => (
                <div key={proj.id} className="forge-card p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-bold uppercase text-[#FFB347]">
                      <FolderKanban className="w-3.5 h-3.5" /> Major Project {proj.itemNumber}
                    </span>
                    <span className="rounded-full border border-[#FF7A18]/35 bg-[#FF6A00]/12 px-2 py-0.5 text-[10.5px] font-bold uppercase text-[#FFD09B]">
                      {proj.guidanceLevel}
                    </span>
                  </div>
                  <div className="font-display text-base font-bold text-[#F6F1EB]">{proj.title}</div>
                  <p className="text-xs text-[#C7BDB4] leading-relaxed m-0">{proj.subtitle}</p>
                  {proj.id === 'proj-3' && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {CAPSTONE_OPTIONS.map((opt) => (
                        <span
                          key={opt.id}
                          className="rounded-lg border border-white/[0.08] bg-[#0B0A09] px-2 py-1 text-[11px] text-[#FFD09B]"
                        >
                          {opt.title}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              <div className="forge-card-glow p-4 space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-[#FF8A2B]">
                  <Award className="w-4 h-4" /> Final Step · Verified Certificate
                </div>
                <div className="font-display text-base font-bold text-[#F6F1EB]">
                  60-Min Unaided Monitored Assessment
                </div>
                <p className="text-xs text-[#C7BDB4] leading-relaxed m-0">
                  Unlocks after completing all 48 lessons and 3 major projects. Passing at 70%+ issues a SHA-256 verifiable certificate &amp; PDF.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* TRANSPARENT PRICING & HONEST PROMISE */}
        <section id="pricing" className="space-y-6">
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-[#FF8A2B]">
              Transparent Pricing
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F6F1EB]">
              Learn everything for free. Pay only if you want verified proof.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="forge-card p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#34D399]">
                  Free Learning Track
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-4xl font-bold text-[#F6F1EB]">$0</span>
                  <span className="text-sm text-[#A89E96]">forever · no card required</span>
                </div>
                <ul className="space-y-2 text-sm text-[#E7DFD7] pt-2">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#34D399] shrink-0" />
                    <span>All 48 Python Basics lessons (Units 1–8)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#34D399] shrink-0" />
                    <span>All 3 Major Projects + 4 Capstone options</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#34D399] shrink-0" />
                    <span>Free hints, Socratic guide &amp; Spaced Review</span>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={authenticatedLearner ? onGoAcademy : onGoSignup}
                className="w-full rounded-xl border border-[#FF7A18]/50 bg-[#FF6A00]/15 py-3 text-sm font-bold text-[#FFB347] hover:bg-[#FF6A00]/25 cursor-pointer"
              >
                {authenticatedLearner ? 'Continue Learning Free' : 'Create Free Account →'}
              </button>
            </div>

            <div className="forge-card-glow p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#FFB347]">
                  Monitored Assessment + Verified Certificate
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-4xl font-bold text-[#F6F1EB]">
                    {ASSESSMENT_PRICE_USD}
                  </span>
                  <span className="text-sm text-[#A89E96]">one-time · unlocks after 3 projects</span>
                </div>
                <ul className="space-y-2 text-sm text-[#E7DFD7] pt-2">
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#FF8A2B] shrink-0" />
                    <span>60-minute timed, unaided Python Basics exam (no AI hints)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#FF8A2B] shrink-0" />
                    <span>Instant printable PDF Certificate + QR public verification link</span>
                  </li>
                  <li className="flex items-center gap-2 text-xs text-[#B8AEA5]">
                    <span>
                      Honest scope: verifies monitored unaided performance inside Crucible only; no university credit or employer guarantee claimed.
                    </span>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={authenticatedLearner ? onGoAcademy : onGoSignup}
                className="ember-button w-full rounded-xl py-3 text-sm font-bold cursor-pointer"
              >
                Start Free First — Pay Only at Assessment
              </button>
            </div>
          </div>
        </section>

        {/* CERTIFICATE VERIFIER & FOOTER */}
        <section id="verify" className="forge-card p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-[#FF8A2B]">
                Public Credential Verifier
              </div>
              <h2 className="font-display text-xl font-bold text-[#F6F1EB]">
                Verify a Crucible Python Basics Certificate
              </h2>
              <p className="text-xs sm:text-sm text-[#C7BDB4] m-0">
                Enter any Crucible certificate ID to check authentic completion &amp; unaided score.
              </p>
            </div>

            <form onSubmit={handleVerifySubmit} className="flex w-full md:w-auto gap-2">
              <input
                type="text"
                value={verifySlugInput}
                onChange={(e) => setVerifySlugInput(e.target.value)}
                placeholder="Certificate ID (e.g. crb-nimal-...)"
                className="flex-1 md:w-72 rounded-xl border border-white/[0.12] bg-[#0B0A09] px-3.5 py-2.5 text-xs text-[#F6F1EB] outline-none focus:border-[#FF7A18]"
              />
              <button
                type="submit"
                className="ember-button inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold cursor-pointer shrink-0"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Verify</span>
              </button>
            </form>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.08] bg-[#0B0A09]/80 px-4 py-6 sm:px-6">
        <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-4 text-xs text-[#A89E96]">
          <div className="flex items-center gap-2">
            <CrucibleLogo className="w-5 h-5" />
            <span className="font-semibold text-[#F6F1EB]">Crucible</span>
            <span>· {CRUCIBLE_MOTTO}</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" onClick={onGoLogin} className="hover:text-white cursor-pointer">
              Log In
            </button>
            <button type="button" onClick={onGoSignup} className="hover:text-white cursor-pointer">
              Create Free Account
            </button>
            <button type="button" onClick={() => onGoVerify()} className="hover:text-white cursor-pointer">
              Verify Certificate
            </button>
            <button type="button" onClick={onGoPrivacy} className="hover:text-white cursor-pointer">
              Privacy
            </button>
            <button type="button" onClick={onGoTerms} className="hover:text-white cursor-pointer">
              Terms
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
