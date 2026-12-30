import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Clock3,
  FolderKanban,
  LockKeyhole,
  Play,
  RotateCcw,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';
import { ITEM_INDEX_MAP, PROJECT_IDS } from '../../data/courses/catalog.ts';
import { loadLearningItem } from '../../data/courses/loadNode.ts';
import type { CrucibleSnapshot } from '../../state/crucibleModel.ts';
import type { LearningItem, NavSection } from '../../types/curriculum.ts';
import { InlineCodeText } from '../common/InlineCodeText.tsx';

interface SkillGraphViewProps {
  snapshot: CrucibleSnapshot;
  selectedItemId: string;
  onSelectItem: (itemId: string) => void;
  onOpenLesson: (itemId: string) => void;
  onOpenPractice: (itemId: string) => void;
  onSelectSection: (section: NavSection) => void;
}

export function SkillGraphView({
  snapshot,
  selectedItemId,
  onSelectItem,
  onOpenLesson,
  onOpenPractice,
  onSelectSection,
}: SkillGraphViewProps) {
  const [loadedDetail, setLoadedDetail] = useState<LearningItem | null>(null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);

  const inspectedMeta = ITEM_INDEX_MAP[selectedItemId] ?? ITEM_INDEX_MAP[snapshot.currentItemId];
  const inspectedStatus = snapshot.statusFor(inspectedMeta.id);

  useEffect(() => {
    let cancelled = false;
    loadLearningItem(inspectedMeta.id)
      .then((item) => {
        if (!cancelled) setLoadedDetail(item || null);
      })
      .catch(() => {
        if (!cancelled) setLoadedDetail(null);
      });
    return () => {
      cancelled = true;
    };
  }, [inspectedMeta.id]);

  function handleSelectCard(itemId: string) {
    onSelectItem(itemId);
    if (window.innerWidth < 1024) {
      setMobileDetailOpen(true);
    }
  }

  function renderDetailBody(onCloseMobile?: () => void) {
    return (
      <>
        <div className="p-4 sm:p-6 border-b border-white/[0.08] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full border border-[#FF7A18]/35 bg-[#FF6A00]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#FFB347]">
              {inspectedMeta.kind === 'project'
                ? `Project ${inspectedMeta.itemNumber}`
                : `Unit ${inspectedMeta.unitNumber} · Lesson ${inspectedMeta.itemNumber}`}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[#D6CEC6]">
                {inspectedMeta.estimatedMinutes} min · +{inspectedMeta.xpReward} XP
              </span>
              {onCloseMobile && (
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close lesson details"
                  className="rounded-lg border border-white/[0.12] bg-[#161311] p-1.5 text-[#C7BDB4] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <h2 className="font-display text-lg sm:text-xl font-bold text-[#F6F1EB] leading-snug">
            {inspectedMeta.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#D6CEC6] leading-relaxed">{inspectedMeta.subtitle}</p>
        </div>

        <div className="p-4 sm:p-6 space-y-4 sm:space-y-5 flex-1">
          <div className="rounded-2xl border border-white/[0.08] bg-[#141210] p-3.5 sm:p-4 space-y-1.5 text-xs">
            <div className="font-bold text-[#FFB347]">
              Status:{' '}
              {inspectedStatus === 'completed'
                ? 'Completed ✓'
                : inspectedStatus === 'current'
                ? 'Current Milestone (Up Next)'
                : inspectedMeta.kind === 'project' && snapshot.lessonsCompleted >= snapshot.lessonsTotal
                ? 'Ready to build (48 lessons complete)'
                : 'Complete earlier lessons to unlock'}
            </div>
            <div className="text-[#C7BDB4]">
              Mode:{' '}
              <span className="font-semibold text-[#F6F1EB]">
                {inspectedMeta.mode === 'studio' ? 'Studio Mode (multi-step build)' : 'Beginner Lesson Mode (6 tiny steps)'}
              </span>
            </div>
          </div>

          {inspectedStatus !== 'locked' ||
          (inspectedMeta.kind === 'project' && snapshot.lessonsCompleted >= snapshot.lessonsTotal) ? (
            <div className="space-y-2.5">
              <button
                onClick={() => {
                  onCloseMobile?.();
                  onOpenLesson(inspectedMeta.id);
                }}
                className="ember-button w-full py-3 px-4 rounded-xl text-sm font-bold cursor-pointer flex items-center justify-center gap-2"
              >
                <BookOpen className="w-4 h-4" />
                <span>
                  {inspectedStatus === 'completed'
                    ? 'Review Lesson'
                    : inspectedMeta.kind === 'project'
                    ? 'Open Project'
                    : 'Start Lesson'}
                </span>
              </button>

              {inspectedStatus === 'completed' && inspectedMeta.kind === 'lesson' && (
                <button
                  onClick={() => {
                    onCloseMobile?.();
                    onOpenPractice(inspectedMeta.id);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl border border-[#FF7A18]/40 bg-[#FF6A00]/10 text-[#FFB347] hover:bg-[#FF6A00]/18 text-xs font-bold cursor-pointer flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Practice Spaced Review</span>
                </button>
              )}
            </div>
          ) : (
            <button
              onClick={() => {
                onCloseMobile?.();
                onOpenLesson(snapshot.currentItemId);
              }}
              className="ember-button w-full py-3 px-4 rounded-xl text-sm font-bold cursor-pointer flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Continue Current Lesson</span>
            </button>
          )}

          {loadedDetail?.id === inspectedMeta.id && (
            <div className="space-y-3.5 text-xs pt-2 border-t border-white/[0.08]">
              {loadedDetail.beginner ? (
                <>
                  <div>
                    <h3 className="font-bold text-[#FFB347] mb-1">Everyday Analogy</h3>
                    <p className="text-[#E6DDD4] leading-relaxed">
                      <InlineCodeText text={loadedDetail.beginner.analogyHeadline} />
                    </p>
                  </div>
                  <div>
                    <h3 className="font-bold text-[#F6F1EB] mb-1.5">Tiny Example</h3>
                    <pre className="p-3 rounded-xl bg-[#090807] border border-white/[0.08] font-mono-tech text-xs text-[#F6F1EB] whitespace-pre-wrap break-words leading-relaxed">
                      {loadedDetail.beginner.tinyExampleCode}
                    </pre>
                  </div>
                </>
              ) : loadedDetail.studio ? (
                <>
                  <div>
                    <h3 className="font-bold text-[#FFB347] mb-1">Overview</h3>
                    <p className="text-[#E6DDD4] leading-relaxed">
                      <InlineCodeText text={loadedDetail.studio.learnSummary} />
                    </p>
                  </div>
                  <div>
                    <h3 className="font-bold text-[#F6F1EB] mb-1.5">Goal</h3>
                    <p className="text-[#C7BDB4] leading-relaxed">
                      <InlineCodeText text={loadedDetail.studio.objective} />
                    </p>
                  </div>
                </>
              ) : null}
            </div>
          )}
        </div>
      </>
    );
  }

  return (
    <div className="home-canvas h-full overflow-y-auto lg:overflow-hidden flex flex-col lg:flex-row">
      {/* Left / Main Scrollable 8-Unit + 3-Project Roadmap */}
      <div className="flex-1 min-w-0 lg:overflow-y-auto p-3.5 pb-20 sm:p-6 lg:p-8 lg:pb-8 space-y-6">
        {/* Top Roadmap Summary Header */}
        <div className="forge-card-glow p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wider text-[#FFB347]">
              Python Basics · Complete Learning Path
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F6F1EB]">
              8 Units · 48 Lessons · 3 Projects
            </h1>
            <p className="text-sm text-[#E2D9D0]">
              {snapshot.lessonsCompleted} of {snapshot.lessonsTotal} lessons ·{' '}
              {snapshot.projectsCompleted} of {snapshot.projectsTotal} projects ·{' '}
              <span className="font-bold text-[#FFB347]">{snapshot.overallProgressPct}% complete</span>
            </p>
          </div>

          <button
            onClick={() =>
              snapshot.allCourseWorkDone
                ? onSelectSection('certificates')
                : onOpenLesson(snapshot.currentItemId)
            }
            className="ember-button shrink-0 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold cursor-pointer"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>
              {snapshot.allCourseWorkDone
                ? 'Go to Monitored Assessment'
                : `Continue: ${ITEM_INDEX_MAP[snapshot.currentItemId]?.title}`}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* All 8 Units in Order (6 Readable Cards per Unit) */}
        <div className="space-y-6">
          {snapshot.unitSnapshots.map(({ unit, completedLessons, totalLessons, status: unitStatus }) => (
            <section
              key={unit.unitNumber}
              className="forge-card p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.08] pb-3.5">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-lg font-mono-tech text-xs font-bold ${
                        unitStatus === 'completed'
                          ? 'bg-[#FF7A18]/25 text-[#FFB347]'
                          : unitStatus === 'current'
                          ? 'bg-[#FF6A00] text-white'
                          : 'bg-[#1D1916] text-[#C7BDB4]'
                      }`}
                    >
                      {unit.unitNumber}
                    </span>
                    <h2 className="font-display text-lg sm:text-xl font-bold text-[#F6F1EB]">
                      Unit {unit.unitNumber}: {unit.title}
                    </h2>
                  </div>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#C7BDB4] leading-relaxed">
                    {unit.subtitle}
                  </p>
                </div>

                <span className="rounded-full border border-white/[0.1] bg-[#141210] px-3 py-1 font-mono-tech text-xs font-bold text-[#FFB347] shrink-0">
                  {completedLessons}/{totalLessons} done
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
                {unit.lessonIds.map((id) => {
                  const meta = ITEM_INDEX_MAP[id];
                  if (!meta) return null;
                  const status = snapshot.statusFor(id);
                  const isSelected = id === inspectedMeta.id;
                  const isCurrent = status === 'current';
                  const isDone = status === 'completed';

                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleSelectCard(id)}
                      className={`rounded-2xl p-4 text-left border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                        isSelected
                          ? 'border-[#FF8A2B] bg-[#1C140E] shadow-[0_0_24px_rgba(255,106,0,0.22)]'
                          : isCurrent
                          ? 'border-[#FF7A18]/55 bg-[#17110C]'
                          : isDone
                          ? 'border-[#FF7A18]/30 bg-[#14110F] hover:border-[#FF7A18]/55'
                          : 'border-white/[0.08] bg-[#100F0E] hover:border-white/[0.18]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-xs font-bold text-[#FFB347]">
                          {unit.unitNumber}.{meta.itemNumber}
                        </span>
                        {isDone ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FF6A00]/18 px-2.5 py-0.5 text-[11px] font-semibold text-[#FFB347]">
                            <Check className="h-3 w-3 stroke-[2.8]" />
                            Completed
                          </span>
                        ) : isCurrent ? (
                          <span className="rounded-full bg-[#FF6A00] px-2.5 py-0.5 text-[11px] font-bold text-white">
                            Up next
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#A89E96]">
                            <LockKeyhole className="h-3 w-3" />
                            Locked
                          </span>
                        )}
                      </div>

                      <div className="space-y-1">
                        <h3 className="text-sm font-bold text-[#F6F1EB] leading-snug">
                          {meta.title}
                        </h3>
                        <p className="text-xs text-[#C7BDB4] line-clamp-2 leading-relaxed">
                          {meta.subtitle}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-1 text-xs text-[#D6CEC6]">
                        <span className="inline-flex items-center gap-1">
                          <Clock3 className="h-3.5 w-3.5 text-[#FF8A2B]" />
                          {meta.estimatedMinutes} min
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-[#FFB347]">
                          <Zap className="h-3.5 w-3.5" />+{meta.xpReward} XP
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}

          {/* After Unit 8: Exact 3 Major Projects */}
          <section className="forge-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.08] pb-3.5">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FFB347]">
                  <FolderKanban className="h-4 w-4 text-[#FF8A2B]" />
                  <span>After All 48 Lessons · Studio Mode Projects</span>
                </div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#F6F1EB] mt-1">
                  3 Major Projects (Guided to Independent)
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#C7BDB4]">
                  Build real programs combining all 8 units with gradually fading scaffolding before the monitored assessment.
                </p>
              </div>
              <span className="rounded-full border border-white/[0.1] bg-[#141210] px-3 py-1 font-mono-tech text-xs font-bold text-[#FFB347]">
                {snapshot.projectsCompleted}/3 done
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {PROJECT_IDS.map((pid) => {
                const proj = ITEM_INDEX_MAP[pid];
                if (!proj) return null;
                const status = snapshot.statusFor(pid);
                const isSelected = pid === inspectedMeta.id;
                const isCurrent = status === 'current';
                const isDone = status === 'completed';

                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => handleSelectCard(pid)}
                    className={`rounded-2xl p-4 text-left border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                      isSelected
                        ? 'border-[#FF8A2B] bg-[#1C140E] shadow-[0_0_24px_rgba(255,106,0,0.22)]'
                        : isCurrent
                        ? 'border-[#FF7A18]/55 bg-[#17110C]'
                        : isDone
                        ? 'border-[#FF7A18]/30 bg-[#14110F]'
                        : 'border-white/[0.08] bg-[#100F0E]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full border border-[#FF7A18]/35 bg-[#FF6A00]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#FFB347] uppercase">
                        {proj.guidanceLevel}
                      </span>
                      {isDone ? (
                        <span className="text-xs font-bold text-[#FFB347]">Completed</span>
                      ) : isCurrent ? (
                        <span className="rounded-full bg-[#FF6A00] px-2.5 py-0.5 text-[11px] font-bold text-white">
                          Up next
                        </span>
                      ) : (
                        <LockKeyhole className="h-3.5 w-3.5 text-[#A89E96]" />
                      )}
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-[#F6F1EB] leading-snug">{proj.title}</h3>
                      <p className="text-xs text-[#C7BDB4] leading-relaxed">{proj.subtitle}</p>
                    </div>

                    <div className="flex items-center justify-between pt-1 text-xs text-[#D6CEC6]">
                      <span>{proj.estimatedMinutes} min</span>
                      <span className="font-bold text-[#FFB347]">+{proj.xpReward} XP</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Final Milestone: Monitored Assessment + Verified Certificate */}
          <section className="forge-card-glow p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FF6A00]/20 border border-[#FF7A18]/45 text-[#FFB347]">
                {snapshot.certificate ? <Award className="h-6 w-6" /> : <ShieldCheck className="h-6 w-6" />}
              </span>
              <div className="space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider text-[#FFB347]">
                  Final Step · Paid Monitored Credential
                </div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#F6F1EB]">
                  Monitored Assessment + Verified Certificate
                </h2>
                <p className="text-xs sm:text-sm text-[#E2D9D0] leading-relaxed">
                  Unlocks after completing all 48 lessons and 3 major projects. 6 practical tasks · 60 min · 70% pass standard.
                </p>
              </div>
            </div>

            <button
              onClick={() => onSelectSection('certificates')}
              className="ember-button shrink-0 rounded-xl px-5 py-2.5 text-sm font-bold cursor-pointer"
            >
              {snapshot.assessmentStatus === 'passed'
                ? 'View Certificate'
                : snapshot.assessmentStatus === 'ready'
                ? 'Start Assessment'
                : 'View Unlock Status'}
            </button>
          </section>
        </div>
      </div>

      {/* Non-Overlapping Side-by-Side Desktop Lesson Detail Panel */}
      <aside
        aria-label="Lesson details"
        className="hidden lg:flex w-[380px] xl:w-[400px] shrink-0 border-l border-white/[0.08] bg-[#0D0B0A] flex-col overflow-y-auto"
      >
        {renderDetailBody()}
      </aside>

      {/* Mobile / Tablet Tap-Opened Bottom Sheet (avoids buried panel at bottom of 48 cards) */}
      {mobileDetailOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-2 sm:p-4 lg:hidden"
          onClick={() => setMobileDetailOpen(false)}
        >
          <aside
            aria-label="Lesson details"
            className="w-full max-w-lg max-h-[85dvh] overflow-y-auto rounded-2xl border border-[#FF7A18]/35 bg-[#0D0B0A] shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {renderDetailBody(() => setMobileDetailOpen(false))}
          </aside>
        </div>
      )}
    </div>
  );
}
