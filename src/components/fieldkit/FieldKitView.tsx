import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Flame,
  RotateCcw,
  Sparkles,
  Zap,
} from 'lucide-react';
import { api } from '../../api/client.ts';
import { ITEM_INDEX_MAP } from '../../data/courses/catalog.ts';
import { loadLearningItem } from '../../data/courses/loadNode.ts';
import type { CrucibleSnapshot } from '../../state/crucibleModel.ts';
import type { CrucibleProfileState, LearningItem } from '../../types/curriculum.ts';
import { InteractiveBuildCard, PredictOutputCard } from '../common/DrillCardRunner.tsx';

interface FieldKitViewProps {
  snapshot: CrucibleSnapshot;
  initialItemId?: string;
  onProfileUpdate: (profile: CrucibleProfileState) => void;
  onOpenLesson: (itemId: string) => void;
}

export function FieldKitView({
  snapshot,
  initialItemId,
  onProfileUpdate,
  onOpenLesson,
}: FieldKitViewProps) {
  const dueIds = snapshot.dueReviewIds;
  const [selectedId, setSelectedId] = useState<string>(
    () => (initialItemId && dueIds.includes(initialItemId) ? initialItemId : dueIds[0] || '')
  );
  const [loadedItem, setLoadedItem] = useState<LearningItem | null>(null);
  const [round, setRound] = useState<'predict' | 'build' | 'done'>('predict');
  const [predictSolved, setPredictSolved] = useState(false);
  const [buildSolved, setBuildSolved] = useState(false);
  const [savingReview, setSavingReview] = useState(false);

  useEffect(() => {
    if (initialItemId && dueIds.includes(initialItemId)) {
      setSelectedId(initialItemId);
    } else if (!selectedId || !dueIds.includes(selectedId)) {
      setSelectedId(dueIds[0] || '');
    }
  }, [initialItemId, dueIds.join(',')]);

  useEffect(() => {
    let cancelled = false;
    if (!selectedId) {
      setLoadedItem(null);
      return;
    }
    setRound('predict');
    setPredictSolved(false);
    setBuildSolved(false);

    loadLearningItem(selectedId).then((item) => {
      if (!cancelled) {
        setLoadedItem(item ?? null);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  async function finishReview() {
    if (!selectedId) return;
    setSavingReview(true);
    try {
      const res = await api.completePracticeReview(selectedId);
      onProfileUpdate(res.profile);
      setRound('done');
    } finally {
      setSavingReview(false);
    }
  }

  // Empty state if learner hasn't completed any lessons yet
  if (snapshot.learnedIds.length === 0) {
    const firstMeta = ITEM_INDEX_MAP[snapshot.currentItemId];
    return (
      <div className="flex-1 overflow-y-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl forge-card p-7 text-center space-y-4">
          <RotateCcw className="w-10 h-10 text-[#FF8A2B] mx-auto" />
          <h1 className="font-display text-2xl font-bold text-[#F6F1EB]">
            Spaced Review Unlocks After Lesson 1
          </h1>
          <p className="text-sm text-[#C7BDB4] max-w-md mx-auto leading-relaxed">
            Practice refreshes concepts you have already learned so nothing fades. Complete your first Python lesson to start building your review queue.
          </p>
          <button
            type="button"
            onClick={() => onOpenLesson(firstMeta.id)}
            className="ember-button inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer"
          >
            <span>Start {firstMeta.title}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  const activeMeta = selectedId ? ITEM_INDEX_MAP[selectedId] : null;
  const currentIdx = dueIds.indexOf(selectedId);
  const nextDueId = currentIdx >= 0 && currentIdx + 1 < dueIds.length ? dueIds[currentIdx + 1] : dueIds[0];

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-5 pb-10">
        {/* Practice Header */}
        <section className="forge-card p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF8A2B]">
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Spaced Review · Already-Learned Concepts</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F6F1EB]">
              Practice &amp; Memory Refresh
            </h1>
            <p className="text-sm text-[#C7BDB4]">
              Quick 2-minute recall drills from your {snapshot.learnedIds.length} completed Python{' '}
              {snapshot.learnedIds.length === 1 ? 'lesson' : 'lessons'} — no locked surprises.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A18]/35 bg-[#191411] px-3.5 py-1.5 text-xs font-bold text-[#FFB347]">
              <Zap className="w-3.5 h-3.5 fill-current text-[#FF7A18]" />
              +10 XP / review
            </span>
          </div>
        </section>

        {/* Layout: Queue list beside interactive drill */}
        <div className="flex flex-col lg:grid lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: Completed Lessons Review Queue */}
          <aside className="w-full lg:col-span-4 forge-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-[#F6F1EB]">
                Ready to Refresh ({dueIds.length})
              </h2>
              <span className="text-[11px] text-[#9A9189]">Oldest first</span>
            </div>

            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {dueIds.map((id) => {
                const meta = ITEM_INDEX_MAP[id];
                if (!meta) return null;
                const active = id === selectedId;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSelectedId(id)}
                    className={`w-full rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#FF7A18] bg-[#21150E] text-[#F6F1EB]'
                        : 'border-white/[0.08] bg-[#12100E] text-[#C7BDB4] hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono-tech text-[#FFB347] font-semibold">
                        Unit {meta.unitNumber} · {meta.unitNumber}.{meta.itemNumber}
                      </span>
                      <span className="text-[11px] text-[#9A9189]">Completed</span>
                    </div>
                    <div className="font-display text-sm font-semibold text-[#F6F1EB] mt-0.5">
                      {meta.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Column: Active Review Drill */}
          <main className="w-full lg:col-span-8 forge-card p-5 sm:p-6 space-y-5">
            {!loadedItem || !activeMeta ? (
              <div className="py-8 text-center text-sm text-[#B8AEA5]">
                Loading practice drill...
              </div>
            ) : loadedItem.mode !== 'beginner' || !loadedItem.beginner ? (
              // Studio completed items open cleanly into lesson review mode
              <div className="space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-[#FF8A2B]">
                  Project &amp; Studio Recall
                </div>
                <h2 className="font-display text-xl font-bold text-[#F6F1EB]">
                  {loadedItem.title}
                </h2>
                <p className="text-sm text-[#C7BDB4] leading-relaxed">
                  {loadedItem.studio?.learnSummary || loadedItem.subtitle}
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={savingReview}
                    onClick={finishReview}
                    className="ember-button px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Mark Reviewed (+10 XP)
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenLesson(loadedItem.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/[0.1] text-xs font-semibold text-[#E7DFD7] hover:text-white cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Open Full Lesson</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
                  <div>
                    <div className="text-xs font-semibold text-[#FFB347]">
                      Reviewing {activeMeta.unitNumber}.{activeMeta.itemNumber} · {activeMeta.title}
                    </div>
                    <div className="text-xs text-[#9A9189] mt-0.5">
                      {round === 'predict'
                        ? 'Round 1 of 2 — Predict Output'
                        : round === 'build'
                        ? 'Round 2 of 2 — Rebuild Pattern'
                        : 'Memory Refreshed!'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenLesson(loadedItem.id)}
                    className="text-xs font-semibold text-[#C7BDB4] hover:text-white underline-offset-4 hover:underline cursor-pointer"
                  >
                    Re-open full lesson
                  </button>
                </div>

                {round === 'predict' && (
                  <PredictOutputCard
                    prompt={loadedItem.beginner.predictPrompt}
                    code={loadedItem.beginner.predictCode}
                    options={loadedItem.beginner.predictOptions}
                    correctIndex={loadedItem.beginner.predictCorrectIndex}
                    explanation={loadedItem.beginner.predictExplanation}
                    wrongFeedback={loadedItem.beginner.predictWrongFeedback}
                    solved={predictSolved}
                    onSolved={() => setPredictSolved(true)}
                    actionLabel="Next Quick Puzzle →"
                    onAction={() => setRound('build')}
                  />
                )}

                {round === 'build' && (
                  <InteractiveBuildCard
                    exercise={loadedItem.beginner.buildExercise}
                    seedKey={`practice-${loadedItem.id}`}
                    solved={buildSolved}
                    onSolved={() => setBuildSolved(true)}
                    actionLabel={savingReview ? 'Saving...' : 'Complete Refresh (+10 XP) →'}
                    onAction={finishReview}
                  />
                )}

                {round === 'done' && (
                  <div className="rounded-2xl border border-[#34D399]/35 bg-[#064E3B]/25 p-6 text-center space-y-4">
                    <Sparkles className="w-8 h-8 text-[#34D399] mx-auto" />
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-1.5 text-sm font-bold text-[#A7F3D0]">
                        <Check className="w-4 h-4" />
                        <span>{loadedItem.title} refreshed!</span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#D1FAE5]">
                        +10 XP added to your shared profile ({snapshot.xp} XP total · {snapshot.streakDays}-day streak).
                      </p>
                    </div>
                    <div className="flex flex-wrap justify-center gap-2.5">
                      {nextDueId && nextDueId !== selectedId && (
                        <button
                          type="button"
                          onClick={() => setSelectedId(nextDueId)}
                          className="ember-button px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                        >
                          Practice Next Lesson →
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenLesson(snapshot.currentItemId)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/[0.12] bg-[#141210] text-xs font-semibold text-[#F6F1EB] cursor-pointer"
                      >
                        <Flame className="w-3.5 h-3.5 text-[#FF8A2B]" />
                        <span>Continue Next Course Lesson</span>
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
