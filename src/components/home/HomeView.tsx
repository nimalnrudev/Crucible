import { useId } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  Clock3,
  Flame,
  FolderKanban,
  GitBranch,
  LockKeyhole,
  Play,
  RotateCcw,
  ShieldCheck,
  Trophy,
  Zap,
} from 'lucide-react';
import { ITEM_INDEX_MAP, ORDERED_ALL_IDS } from '../../data/courses/catalog.ts';
import type { CrucibleSnapshot } from '../../state/crucibleModel.ts';
import type { NavSection } from '../../types/curriculum.ts';
import { HeroCauldronIllustration } from '../common/ForgeArtwork.tsx';

interface HomeViewProps {
  snapshot: CrucibleSnapshot;
  onOpenLesson: (itemId: string) => void;
  onOpenPractice: (itemId?: string) => void;
  onSelectSection: (section: NavSection) => void;
}

const WEEK_DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const PATH_ROW_HEIGHT = 114;
const SPINE_WIDTH = 126;

export function HomeView({
  snapshot,
  onOpenLesson,
  onOpenPractice,
  onSelectSection,
}: HomeViewProps) {
  const uid = useId().replace(/:/g, '');
  const pathGlowId = `home-path-glow-${uid}`;
  const ringGradId = `home-ring-grad-${uid}`;

  const currentItem = ITEM_INDEX_MAP[snapshot.currentItemId] ?? ITEM_INDEX_MAP['py-u1-1'];
  const currentUnitSnap =
    snapshot.unitSnapshots.find((u) => u.unit.unitNumber === currentItem.unitNumber) ||
    snapshot.unitSnapshots[0];

  // Show a calm 5-item window centered around the current lesson/project
  const currentIndex = Math.max(0, ORDERED_ALL_IDS.indexOf(currentItem.id));
  const pathStart = Math.max(0, currentIndex - 1);
  const visibleItems = ORDERED_ALL_IDS.slice(pathStart, Math.min(ORDERED_ALL_IDS.length, pathStart + 5))
    .map((id) => ITEM_INDEX_MAP[id])
    .filter(Boolean);

  const weeklyGoalTarget = 5;
  const weeklyDoneDays = Math.min(weeklyGoalTarget, Math.max(0, snapshot.streakDays));
  const ringRadius = 34;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * (1 - weeklyDoneDays / weeklyGoalTarget);

  const nextReviewId = snapshot.dueReviewIds[0];
  const nextReviewItem = nextReviewId ? ITEM_INDEX_MAP[nextReviewId] : undefined;

  const totalSpineNodes = visibleItems.length + 1;
  const totalSpineHeight = totalSpineNodes * PATH_ROW_HEIGHT;

  return (
    <div className="home-canvas h-full overflow-y-auto">
      <div className="home-layout mx-auto max-w-[1440px] space-y-4 sm:space-y-5 px-3.5 py-3.5 pb-20 sm:px-6 md:pb-6 lg:px-8 lg:py-5">
        {/* Top Hero Course Banner */}
        <section className="home-course-banner relative overflow-hidden rounded-[22px] border border-[#FF7A18]/28 px-5 py-5 sm:px-7">
          <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0 flex-1 space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A18]/45 bg-[#FF6A00]/16 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#FFB347]">
                  Python Basics
                </span>
                <span className="text-xs sm:text-sm font-medium text-[#E8DFD5]">
                  {currentItem.kind === 'project'
                    ? 'Major Projects & Capstone'
                    : `Unit ${currentItem.unitNumber}: ${currentItem.unitTitle}`}
                </span>
              </div>

              <div>
                <h1 className="font-display text-2xl font-bold leading-tight tracking-tight text-[#F6F1EB] sm:text-3xl lg:text-[32px]">
                  {snapshot.allCourseWorkDone
                    ? 'All 48 lessons & 3 projects complete!'
                    : `Up next: ${currentItem.title}`}
                </h1>
                <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#E2D9D0]">
                  {snapshot.freePromise}
                </p>
              </div>

              {/* Overall Shared Progress + Primary Continue CTA */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-1">
                <div className="flex-1 max-w-lg">
                  <div className="flex items-center justify-between text-xs font-medium mb-1.5">
                    <span className="text-[#E6DDD4]">
                      {snapshot.lessonsCompleted} of {snapshot.lessonsTotal} lessons ·{' '}
                      {snapshot.projectsCompleted} of {snapshot.projectsTotal} projects
                    </span>
                    <span className="font-mono-tech font-bold text-[#FFB347]">
                      {snapshot.overallProgressPct}%
                    </span>
                  </div>
                  <div className="relative h-2.5 overflow-visible rounded-full bg-[#241A14]">
                    <div
                      className="forge-flame-bar relative h-full rounded-full transition-[width] duration-500"
                      style={{ width: `${Math.max(4, snapshot.overallProgressPct)}%` }}
                    >
                      <span className="absolute -right-2 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-[#1C0E06] border border-[#FF9A3C]/70 shadow-[0_0_12px_rgba(255,106,0,0.8)]">
                        <Flame className="h-3 w-3 text-[#FFB347] fill-current" />
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() =>
                    snapshot.allCourseWorkDone
                      ? onSelectSection('certificates')
                      : onOpenLesson(currentItem.id)
                  }
                  className="ember-button shrink-0 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>
                    {snapshot.allCourseWorkDone
                      ? 'Go to Monitored Assessment'
                      : `Continue (${currentItem.estimatedMinutes} min)`}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="hidden sm:flex items-center shrink-0 pr-2">
              <HeroCauldronIllustration className="w-28 h-28 lg:w-32 lg:h-32 drop-shadow-[0_0_24px_rgba(255,106,0,0.22)]" />
            </div>
          </div>
        </section>

        {/* Main Split: Winding S-Curve Learning Trail + Right Utility Cards (Zero duplicate Continue Lesson card!) */}
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.58fr)_minmax(300px,0.88fr)]">
          {/* Left: Winding S-Curve Trail ("Your Path") */}
          <section className="forge-card min-w-0 p-4 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FF8A2B]">
                  {currentItem.kind === 'project'
                    ? 'Your Path · Final Stage'
                    : `Your Path · Unit ${currentUnitSnap.unit.unitNumber}`}
                </div>
                <h2 className="mt-0.5 font-display text-lg font-bold text-[#F6F1EB]">
                  {currentItem.kind === 'project'
                    ? '3 Major Projects & Assessment'
                    : currentUnitSnap.unit.title}
                </h2>
              </div>

              <button
                onClick={() => onSelectSection('roadmap')}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-[#EFE8E0] hover:border-[#FF7A18]/60 hover:text-white cursor-pointer"
              >
                <GitBranch className="h-3.5 w-3.5 text-[#FF8A2B]" />
                Full 8-Unit Roadmap
              </button>
            </div>

            <div className="relative">
              {/* Desktop SVG Bezier S-Curve */}
              <svg
                className="pointer-events-none hidden sm:block absolute left-0 top-0"
                width={SPINE_WIDTH}
                height={totalSpineHeight}
                viewBox={`0 0 ${SPINE_WIDTH} ${totalSpineHeight}`}
                aria-hidden="true"
              >
                <defs>
                  <filter id={pathGlowId} x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="2.4" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                {Array.from({ length: totalSpineNodes - 1 }).map((_, i) => {
                  const x1 = i % 2 === 0 ? 36 : 90;
                  const y1 = i * PATH_ROW_HEIGHT + PATH_ROW_HEIGHT / 2;
                  const x2 = (i + 1) % 2 === 0 ? 36 : 90;
                  const y2 = (i + 1) * PATH_ROW_HEIGHT + PATH_ROW_HEIGHT / 2;
                  const itemA = visibleItems[i];
                  const stA = itemA ? snapshot.statusFor(itemA.id) : 'locked';
                  const lit = stA === 'completed';
                  const d = `M ${x1} ${y1} C ${x1} ${y1 + 52}, ${x2} ${y2 - 52}, ${x2} ${y2}`;
                  return (
                    <path
                      key={i}
                      d={d}
                      fill="none"
                      stroke={lit ? '#FF7A18' : '#352D27'}
                      strokeWidth={lit ? '3.2' : '2.4'}
                      strokeLinecap="round"
                      strokeDasharray={lit ? '1 9' : '4 8'}
                      filter={lit ? `url(#${pathGlowId})` : undefined}
                      opacity={lit ? 0.95 : 0.72}
                    />
                  );
                })}
              </svg>

              {/* Mobile Vertical Glow Connector */}
              <div
                aria-hidden="true"
                className="sm:hidden pointer-events-none absolute left-[27px] top-8 bottom-8 w-[2px] border-l-2 border-dashed border-[#FF7A18]/45"
              />

              <div className="relative z-10 flex flex-col gap-3 sm:gap-0">
                {visibleItems.map((item, index) => {
                  const status = snapshot.statusFor(item.id);
                  const active = status === 'current';
                  const projectOpenable =
                    item.kind === 'project' && snapshot.lessonsCompleted >= snapshot.lessonsTotal;
                  const canOpen = status !== 'locked' || projectOpenable;
                  const orbCx = index % 2 === 0 ? 36 : 90;
                  const stepTag =
                    item.kind === 'project'
                      ? `Project ${item.itemNumber}`
                      : `Unit ${item.unitNumber} · Lesson ${item.itemNumber}`;

                  return (
                    <div key={item.id} className="flex items-center gap-3 sm:h-[114px]">
                      {/* Mobile Orb */}
                      <div className="relative flex w-14 shrink-0 flex-col items-center sm:hidden">
                        {active && (
                          <span className="mb-1 whitespace-nowrap rounded-full bg-gradient-to-r from-[#FF8F2B] to-[#FF5E00] px-2 py-0.5 text-[9.5px] font-bold uppercase text-white shadow-[0_3px_10px_rgba(255,106,0,0.45)]">
                            Up next
                          </span>
                        )}
                        <button
                          type="button"
                          disabled={!canOpen}
                          onClick={() => canOpen && onOpenLesson(item.id)}
                          aria-label={item.title}
                          className={`flex items-center justify-center rounded-full ${
                            active
                              ? 'forge-orb-active h-12 w-12 text-white cursor-pointer'
                              : status === 'completed'
                              ? 'h-10 w-10 border-2 border-[#FF7A18]/80 bg-[#23140A] text-[#FFB347] cursor-pointer'
                              : projectOpenable
                              ? 'h-10 w-10 border border-[#FF7A18]/45 bg-[#1B130E] text-[#FFB347] cursor-pointer'
                              : 'h-10 w-10 border border-white/[0.1] bg-[#141211] text-[#8E847C] cursor-not-allowed'
                          }`}
                        >
                          {status === 'completed' ? (
                            <Check className="h-4 w-4 stroke-[2.6]" />
                          ) : active || projectOpenable ? (
                            <Play className="ml-0.5 h-4 w-4 fill-current" />
                          ) : (
                            <LockKeyhole className="h-4 w-4" />
                          )}
                        </button>
                      </div>

                      {/* Desktop S-Curve Orb */}
                      <div className="relative hidden sm:block h-full shrink-0" style={{ width: `${SPINE_WIDTH}px` }}>
                        {active && (
                          <div
                            className="absolute -translate-x-1/2 z-20 whitespace-nowrap rounded-full bg-gradient-to-r from-[#FF8F2B] to-[#FF5E00] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-[0_4px_14px_rgba(255,106,0,0.45)]"
                            style={{ left: `${orbCx}px`, top: '4px' }}
                          >
                            Up next
                          </div>
                        )}
                        <button
                          type="button"
                          disabled={!canOpen}
                          onClick={() => canOpen && onOpenLesson(item.id)}
                          aria-label={item.title}
                          className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full transition-transform ${
                            active
                              ? 'forge-orb-active h-[58px] w-[58px] text-white cursor-pointer hover:scale-105'
                              : status === 'completed'
                              ? 'h-12 w-12 border-2 border-[#FF7A18]/80 bg-[#23140A] text-[#FFB347] shadow-[0_0_20px_rgba(255,106,0,0.28)] cursor-pointer hover:scale-105'
                              : projectOpenable
                              ? 'h-11 w-11 border border-[#FF7A18]/45 bg-[#1B130E] text-[#FFB347] cursor-pointer hover:scale-105'
                              : 'h-11 w-11 border border-white/[0.1] bg-[#141211] text-[#8A817A] cursor-not-allowed'
                          }`}
                          style={{ left: `${orbCx}px` }}
                        >
                          {status === 'completed' ? (
                            <Check className="h-5 w-5 stroke-[2.6]" />
                          ) : active || projectOpenable ? (
                            <Play className="ml-0.5 h-5 w-5 fill-current" />
                          ) : (
                            <LockKeyhole className="h-4 w-4" />
                          )}
                        </button>
                      </div>

                      {/* Path Card */}
                      <div
                        className={`min-w-0 flex-1 rounded-2xl px-4 py-3 transition-all ${
                          orbCx === 36 ? 'sm:-ml-3' : 'sm:ml-0'
                        } ${
                          active
                            ? 'forge-card-glow'
                            : status === 'completed'
                            ? 'border border-[#FF7A18]/30 bg-[#16110D]/90'
                            : projectOpenable
                            ? 'border border-white/[0.12] bg-[#141210]'
                            : 'border border-white/[0.08] bg-[#11100F]/85 opacity-80'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[11px] font-semibold text-[#FFB347]">{stepTag}</span>
                              {status === 'completed' && (
                                <span className="rounded-full bg-[#FF6A00]/18 px-2 py-0.5 text-[10.5px] font-semibold text-[#FFB347]">
                                  Completed
                                </span>
                              )}
                            </div>
                            <h3 className="mt-0.5 truncate text-sm font-bold text-[#F6F1EB]">
                              {item.title}
                            </h3>
                            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#C7BDB4]">
                              <span className="inline-flex items-center gap-1">
                                <Clock3 className="h-3.5 w-3.5 text-[#FF8A2B]" />
                                {item.estimatedMinutes} min
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Zap className="h-3.5 w-3.5 text-[#FFB347]" />+{item.xpReward} XP
                              </span>
                            </div>
                          </div>

                          {active ? (
                            <button
                              onClick={() => onOpenLesson(item.id)}
                              className="ember-button shrink-0 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer"
                            >
                              <span>Start</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          ) : status === 'completed' ? (
                            <button
                              onClick={() => onOpenLesson(item.id)}
                              className="shrink-0 rounded-xl border border-white/[0.12] bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-[#F6F1EB] hover:border-[#FF7A18]/60 cursor-pointer"
                            >
                              Review
                            </button>
                          ) : projectOpenable ? (
                            <button
                              onClick={() => onOpenLesson(item.id)}
                              className="shrink-0 rounded-xl border border-[#FF7A18]/45 bg-[#FF6A00]/15 px-3 py-1.5 text-xs font-semibold text-[#FFB347] hover:bg-[#FF6A00]/25 cursor-pointer"
                            >
                              Open Project
                            </button>
                          ) : (
                            <span className="hidden sm:inline text-xs font-medium text-[#9A9189] shrink-0">
                              Locked
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* End Milestone Node */}
                <div className="flex items-center gap-3 sm:h-[114px]">
                  <div className="flex w-14 shrink-0 justify-center sm:hidden">
                    <button
                      type="button"
                      onClick={() => onSelectSection('certificates')}
                      title="Monitored Assessment & Verified Certificate"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#FF7A18]/35 bg-[#171310] text-[#FF9A3C] cursor-pointer"
                    >
                      <Trophy className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="relative hidden sm:block h-full shrink-0" style={{ width: `${SPINE_WIDTH}px` }}>
                    <button
                      type="button"
                      onClick={() => onSelectSection('certificates')}
                      title="Monitored Assessment & Verified Certificate"
                      className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full border border-[#FF7A18]/35 bg-[#171310] text-[#FF9A3C] hover:border-[#FF7A18] cursor-pointer"
                      style={{ left: `${visibleItems.length % 2 === 0 ? 36 : 90}px` }}
                    >
                      <Trophy className="h-5 w-5" />
                    </button>
                  </div>

                  <div
                    className={`min-w-0 flex-1 rounded-2xl border border-white/[0.08] bg-[#11100F] px-4 py-3 ${
                      visibleItems.length % 2 === 0 ? 'sm:-ml-3' : 'sm:ml-0'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#F6F1EB]">
                          Monitored Assessment &amp; Certificate
                        </div>
                        <div className="text-xs text-[#C7BDB4] mt-0.5">
                          Unlocks after all 48 lessons and 3 major projects.
                        </div>
                      </div>
                      <button
                        onClick={() => onSelectSection('certificates')}
                        className="shrink-0 text-xs font-semibold text-[#FFB347] hover:underline cursor-pointer"
                      >
                        Details &rarr;
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Right Momentum Column: Useful Non-Duplicate Cards */}
          <aside className="flex min-w-0 flex-col gap-4">
            {/* 1. Weekly Streak & XP Ring */}
            <section className="forge-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Flame className="h-4 w-4 text-[#FF7A18] fill-current" />
                  <h2 className="font-display text-base font-bold text-[#F6F1EB]">Streak &amp; Weekly Goal</h2>
                </div>
                <span className="font-mono-tech text-xs font-bold text-[#FFB347]">
                  {snapshot.xp.toLocaleString()} XP
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div className="relative h-20 w-20 shrink-0">
                  <svg viewBox="0 0 84 84" className="h-full w-full -rotate-90" aria-hidden="true">
                    <defs>
                      <linearGradient id={ringGradId} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#FFD280" />
                        <stop offset="50%" stopColor="#FF6A00" />
                        <stop offset="100%" stopColor="#D94500" />
                      </linearGradient>
                    </defs>
                    <circle cx="42" cy="42" r={ringRadius} fill="none" stroke="#241D18" strokeWidth="7.5" />
                    <circle
                      cx="42"
                      cy="42"
                      r={ringRadius}
                      fill="none"
                      stroke={`url(#${ringGradId})`}
                      strokeWidth="7.5"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringDashOffset}
                      className="transition-[stroke-dashoffset] duration-500"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-display text-base font-bold text-[#F6F1EB] leading-none">
                      {weeklyDoneDays}/{weeklyGoalTarget}
                    </span>
                    <span className="mt-0.5 text-[10px] text-[#C7BDB4]">days</span>
                  </div>
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="text-xs font-bold text-[#F6F1EB]">
                    {snapshot.streakDays}-day learning streak
                  </div>
                  <p className="text-xs text-[#C7BDB4] leading-relaxed">
                    Finish any 1 tiny lesson or spaced review per day to keep it glowing.
                  </p>
                  <div className="flex items-center gap-1.5">
                    {WEEK_DAYS.map((day, di) => {
                      const lit = di < weeklyDoneDays;
                      return (
                        <span
                          key={di}
                          className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${
                            lit
                              ? 'bg-gradient-to-br from-[#FF8F2B] to-[#DE4800] text-white shadow-[0_0_10px_rgba(255,106,0,0.45)]'
                              : 'border border-white/[0.1] bg-[#171412] text-[#9A9189]'
                          }`}
                        >
                          {lit ? <Flame className="h-3 w-3 fill-current" /> : day}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Spaced Review Queue (Already-learned concepts only!) */}
            <section className="forge-card-glow p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <RotateCcw className="h-4 w-4 text-[#FF8A2B]" />
                  <h2 className="font-display text-base font-bold text-[#F6F1EB]">Next Review Due</h2>
                </div>
                <span className="text-xs font-semibold text-[#FFB347]">
                  {snapshot.learnedIds.length} learned
                </span>
              </div>

              {nextReviewItem ? (
                <>
                  <p className="text-xs text-[#E2D9D0] leading-relaxed">
                    Quick 2-minute memory refresher on a concept you already completed:
                  </p>
                  <div className="rounded-xl border border-white/[0.1] bg-[#0B0A09] p-3.5 space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-[#FFB347]">
                      Unit {nextReviewItem.unitNumber} · Lesson {nextReviewItem.itemNumber}
                    </div>
                    <div className="text-sm font-bold text-[#F6F1EB]">{nextReviewItem.title}</div>
                    <div className="text-xs text-[#C7BDB4]">{nextReviewItem.subtitle}</div>
                  </div>
                  <button
                    onClick={() => onOpenPractice(nextReviewItem.id)}
                    className="ember-button w-full rounded-xl py-2.5 text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>Practice Review</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </>
              ) : (
                <p className="text-xs text-[#C7BDB4] leading-relaxed">
                  Finish your first lesson and it will enter the spaced review schedule (days 1, 3, 7, 16).
                </p>
              )}
            </section>

            {/* 3. Unit Goal + Projects / Assessment Unlock Card */}
            <section className="forge-card p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FolderKanban className="h-4 w-4 text-[#FF8A2B]" />
                  <h2 className="font-display text-base font-bold text-[#F6F1EB]">Course Milestones</h2>
                </div>
                <button
                  onClick={() => onSelectSection('roadmap')}
                  className="text-xs font-semibold text-[#FFB347] hover:underline cursor-pointer"
                >
                  All Units &rarr;
                </button>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#141210] px-3.5 py-2.5">
                  <span className="font-medium text-[#EFE8E0]">
                    Unit {currentUnitSnap.unit.unitNumber}: {currentUnitSnap.unit.title}
                  </span>
                  <span className="font-mono-tech font-bold text-[#FFB347]">
                    {currentUnitSnap.completedLessons}/{currentUnitSnap.totalLessons}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#141210] px-3.5 py-2.5">
                  <span className="font-medium text-[#EFE8E0]">Major Projects (1–3)</span>
                  <span className="font-mono-tech font-bold text-[#FFB347]">
                    {snapshot.projectsCompleted}/{snapshot.projectsTotal}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#141210] px-3.5 py-2.5">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#EFE8E0]">
                    {snapshot.certificate ? (
                      <Award className="h-3.5 w-3.5 text-[#FFB347]" />
                    ) : (
                      <ShieldCheck className="h-3.5 w-3.5 text-[#FF8A2B]" />
                    )}
                    Monitored Assessment
                  </span>
                  <span className="font-semibold text-[#FFB347]">
                    {snapshot.assessmentStatus === 'passed'
                      ? 'Certified'
                      : snapshot.assessmentStatus === 'ready'
                      ? 'Unlocked'
                      : 'After P3'}
                  </span>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
