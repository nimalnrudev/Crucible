import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Clock3,
  Flame,
  FolderKanban,
  HelpCircle,
  Lightbulb,
  MessageSquare,
  Play,
  RotateCcw,
  Save,
  Send,
  Sparkles,
  Terminal,
  Wrench,
  Zap,
} from 'lucide-react';
import { ITEM_INDEX_MAP, ORDERED_ALL_IDS } from '../../data/courses/catalog.ts';
import { loadLearningItem } from '../../data/courses/loadNode.ts';
import { runPythonInBrowserWorker } from '../../lib/pyodideRunner.ts';
import type { CrucibleSnapshot } from '../../state/crucibleModel.ts';
import type {
  BeginnerStep,
  LearningItem,
  ProjectFile,
  RunExecutionResult,
  StudioExerciseSpec,
  StudioStep,
} from '../../types/curriculum.ts';
import { generateSocraticHint, type SocraticResponse } from '../../../server/mentor/socraticEngine.ts';
import { InteractiveBuildCard, PredictOutputCard } from '../common/DrillCardRunner.tsx';
import { LessonAnalogyVisual } from '../common/ForgeArtwork.tsx';
import { InlineCodeText } from '../common/InlineCodeText.tsx';
import { CodeEditor } from './CodeEditor.tsx';

interface WorkbenchViewProps {
  itemId: string;
  snapshot: CrucibleSnapshot;
  selectedCapstoneOptionId: string;
  onSelectCapstoneOption: (optionId: string) => void;
  onSelectItem: (itemId: string) => void;
  onRecordExecution: (params: {
    itemId: string;
    kind: 'lesson' | 'project';
    passed: boolean;
    xpReward: number;
  }) => Promise<void>;
  onOpenCertificates: () => void;
}

function draftStorageKey(learnerId: string, itemId: string, optionId = 'default'): string {
  return `crucible:draft:${learnerId}:${itemId}:${optionId}`;
}

function readDraftFiles(key: string, expected: ProjectFile[]): ProjectFile[] | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const saved = JSON.parse(raw) as ProjectFile[];
    const matches =
      Array.isArray(saved) &&
      saved.length === expected.length &&
      saved.every((f, idx) => f.path === expected[idx]?.path);
    return matches ? saved : null;
  } catch {
    return null;
  }
}

const BEGINNER_STEPS: Array<{ id: BeginnerStep; label: string }> = [
  { id: 'analogy', label: '1. Analogy' },
  { id: 'example', label: '2. Example' },
  { id: 'predict', label: '3. Predict' },
  { id: 'build', label: '4. Build' },
  { id: 'write', label: '5. Write' },
  { id: 'win', label: '6. Win' },
];

export function WorkbenchView({
  itemId,
  snapshot,
  selectedCapstoneOptionId,
  onSelectCapstoneOption,
  onSelectItem,
  onRecordExecution,
  onOpenCertificates,
}: WorkbenchViewProps) {
  const [item, setItem] = useState<LearningItem | null>(null);
  const [loading, setLoading] = useState(true);

  // Beginner lesson state
  const [bStep, setBStep] = useState<BeginnerStep>('analogy');
  const [predictSolved, setPredictSolved] = useState(false);
  const [buildSolved, setBuildSolved] = useState(false);
  const [showWriteHint, setShowWriteHint] = useState(false);

  // Shared editor & execution state
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [activeFileIdx, setActiveFileIdx] = useState(0);
  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [execution, setExecution] = useState<RunExecutionResult | null>(null);
  const outputRef = useRef<HTMLDivElement | null>(null);

  // Studio mode state
  const [sStep, setSStep] = useState<StudioStep>('learn');
  const [showStudioHintIdx, setShowStudioHintIdx] = useState(-1);
  const [reflectNotes, setReflectNotes] = useState('');
  const [mentorQuestion, setMentorQuestion] = useState('');
  const [mentorReply, setMentorReply] = useState<SocraticResponse | null>(null);
  const [mentorBusy, setMentorBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setExecution(null);
    setMentorReply(null);
    setShowWriteHint(false);
    setShowStudioHintIdx(-1);
    setReflectNotes('');

    async function load() {
      const loaded = await loadLearningItem(itemId);
      if (cancelled || !loaded) {
        if (!cancelled) setLoading(false);
        return;
      }
      setItem(loaded);

      const activeOptId = loaded.capstoneOptions ? selectedCapstoneOptionId : 'default';
      let starterFiles: ProjectFile[] = [];
      if (loaded.mode === 'beginner' && loaded.beginner) {
        starterFiles = [
          {
            path: 'main.py',
            language: 'python',
            role: 'source',
            content: loaded.beginner.writeStep.starterCode,
          },
        ];
        setBStep('analogy');
        setPredictSolved(Boolean(snapshot.statusFor(loaded.id) === 'completed'));
        setBuildSolved(Boolean(snapshot.statusFor(loaded.id) === 'completed'));
      } else {
        const studio = loaded.capstoneOptions
          ? loaded.capstoneOptions.find((o) => o.id === selectedCapstoneOptionId)?.studio ||
            loaded.capstoneOptions[0].studio
          : loaded.studio;
        starterFiles = studio ? studio.files.map((f) => ({ ...f })) : [];
        setSStep('learn');
      }

      const savedDraft = readDraftFiles(
        draftStorageKey(snapshot.learner.id, loaded.id, activeOptId),
        starterFiles
      );
      if (savedDraft) {
        starterFiles = savedDraft;
      }

      if (!cancelled) {
        setFiles(starterFiles);
        const firstSource = starterFiles.findIndex((f) => !f.readOnly);
        setActiveFileIdx(firstSource >= 0 ? firstSource : 0);
        setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [itemId, selectedCapstoneOptionId, snapshot.learner.id]);

  if (loading || !item) {
    return (
      <div className="flex-1 overflow-y-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl forge-card p-8 text-center text-sm text-[#B8AEA5]">
          Loading lesson workspace...
        </div>
      </div>
    );
  }

  const nextIdx = ORDERED_ALL_IDS.indexOf(item.id) + 1;
  const nextItemId = nextIdx > 0 && nextIdx < ORDERED_ALL_IDS.length ? ORDERED_ALL_IDS[nextIdx] : null;
  const nextItemMeta = nextItemId ? ITEM_INDEX_MAP[nextItemId] : null;
  const itemStatus = snapshot.statusFor(item.id);

  function saveFiles(nextFiles = files) {
    if (!item) return;
    setSaving(true);
    try {
      const key = draftStorageKey(
        snapshot.learner.id,
        item.id,
        item.capstoneOptions ? selectedCapstoneOptionId : 'default'
      );
      localStorage.setItem(key, JSON.stringify(nextFiles));
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 1800);
    } catch {
      // ignore local storage quota
    } finally {
      setSaving(false);
    }
  }

  async function runCode() {
    if (!item) return;
    setRunning(true);
    saveFiles(files);

    let visibleTests = '';
    let hiddenTests = '';
    let commonMistakes: Array<{ pattern: string; tip: string }> | undefined;

    if (item.mode === 'beginner' && item.beginner) {
      visibleTests = item.beginner.writeStep.visibleTests;
      hiddenTests = item.beginner.writeStep.hiddenTests;
      commonMistakes = item.beginner.writeStep.commonMistakes;
    } else {
      const st = item.capstoneOptions
        ? item.capstoneOptions.find((o) => o.id === selectedCapstoneOptionId)?.studio ||
          item.capstoneOptions[0].studio
        : item.studio;
      visibleTests = st?.visibleTests || '';
      hiddenTests = st?.hiddenTests || '';
    }

    try {
      const executionResult = await runPythonInBrowserWorker({
        files,
        visibleTests,
        hiddenTests,
        commonMistakes,
      });
      setExecution(executionResult);
      if (typeof window !== 'undefined' && window.innerWidth < 768) {
        setTimeout(() => {
          outputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 60);
      }
      await onRecordExecution({
        itemId: item.id,
        kind: item.kind,
        passed: executionResult.ok,
        xpReward: item.xpReward,
      });
    } catch (err) {
      setExecution({
        ok: false,
        passedCount: 0,
        totalCount: 1,
        visiblePassed: 0,
        visibleTotal: 1,
        hiddenPassed: 0,
        hiddenTotal: 0,
        durationMs: 0,
        stdout: '',
        stderr: err instanceof Error ? err.message : 'Python worker error',
        friendlyFeedback:
          'Could not run Python in this browser session. Please refresh and try again.',
        tests: [],
      });
    } finally {
      setRunning(false);
    }
  }

  function resetStarterCode() {
    if (!item) return;
    if (item.mode === 'beginner' && item.beginner) {
      setFiles([
        {
          path: 'main.py',
          language: 'python',
          role: 'source',
          content: item.beginner.writeStep.starterCode,
        },
      ]);
      setExecution(null);
      return;
    }
    const studio = item.capstoneOptions
      ? item.capstoneOptions.find((o) => o.id === selectedCapstoneOptionId)?.studio ||
        item.capstoneOptions[0].studio
      : item.studio;
    if (studio) {
      setFiles(studio.files.map((f) => ({ ...f })));
      setExecution(null);
    }
  }

  // ============================================================================
  // A) BEGINNER LESSON MODE (Linear Duolingo-style ramp; zero IDE clutter)
  // ============================================================================
  if (item.mode === 'beginner' && item.beginner) {
    const b = item.beginner;
    const stepIdx = BEGINNER_STEPS.findIndex((s) => s.id === bStep);
    const mainCode = files[0]?.content ?? b.writeStep.starterCode;

    // Match common beginner mistake tip cleanly if Python run failed
    const matchedMistakeTip =
      execution && !execution.ok && b.writeStep.commonMistakes
        ? b.writeStep.commonMistakes.find((m) =>
            new RegExp(m.pattern, 'i').test(mainCode + '\n' + execution.stderr + '\n' + execution.stdout)
          )?.tip
        : undefined;

    return (
      <div className="flex-1 overflow-y-auto px-3 py-3 sm:px-6 sm:py-5 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-3.5 sm:space-y-5 pb-20 md:pb-10">
          {/* Top Lesson Header Card */}
          <div className="forge-card p-3.5 sm:p-6 space-y-3 sm:space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2.5 sm:gap-3">
              <div className="space-y-1 min-w-0">
                <div className="inline-flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-medium text-[#FFB347]">
                  <span className="rounded-full border border-[#FF7A18]/35 bg-[#FF6A00]/15 px-2.5 py-0.5 font-semibold">
                    Unit {item.unitNumber} · {item.unitTitle}
                  </span>
                  <span className="text-[#B8AEA5]">
                    Lesson {item.globalOrder} of 48
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#C7BDB4]">
                    <Clock3 className="w-3.5 h-3.5 text-[#FF8A2B]" />
                    ~{item.estimatedMinutes} min
                  </span>
                </div>
                <h1 className="font-display text-xl sm:text-3xl font-bold text-[#F6F1EB] tracking-tight">
                  {item.title}
                </h1>
                <p className="text-xs sm:text-sm text-[#C7BDB4]">{item.subtitle}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="inline-flex items-center gap-1 rounded-full border border-[#FF7A18]/35 bg-[#191411] px-2.5 py-1 sm:px-3 sm:py-1.5 text-[11px] sm:text-xs font-bold text-[#FFB347]">
                  <Zap className="w-3.5 h-3.5 fill-current text-[#FF7A18]" />+{item.xpReward} XP
                </span>
                {itemStatus === 'completed' && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#34D399]/40 bg-[#064E3B]/35 px-2.5 py-1 sm:px-3 sm:py-1.5 text-[11px] sm:text-xs font-semibold text-[#A7F3D0]">
                    <Check className="w-3.5 h-3.5" />
                    Done
                  </span>
                )}
              </div>
            </div>

            {/* Linear Beginner Progress Rail */}
            <nav aria-label="Lesson steps" className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 sm:gap-2 pt-0.5">
              {BEGINNER_STEPS.map((st, idx) => {
                const active = st.id === bStep;
                const passed = idx < stepIdx || (st.id === 'win' && itemStatus === 'completed');
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      if (idx <= stepIdx || itemStatus === 'completed' || idx <= 2) {
                        setBStep(st.id);
                      }
                    }}
                    className={`rounded-xl border px-2 py-1.5 sm:px-2.5 sm:py-2 text-[11px] sm:text-xs font-semibold text-center transition-colors cursor-pointer ${
                      active
                        ? 'ember-button border-transparent text-[#140B06]'
                        : passed
                        ? 'border-[#34D399]/35 bg-[#064E3B]/25 text-[#A7F3D0]'
                        : 'border-white/[0.08] bg-[#12100E] text-[#9A9189] hover:text-[#F6F1EB]'
                    }`}
                  >
                    {st.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Step 1: Analogy */}
          {bStep === 'analogy' && (
            <section className="forge-card-glow p-4 sm:p-7 space-y-4 sm:space-y-5">
              <div className="flex flex-col md:flex-row md:items-center gap-4 sm:gap-6">
                <div className="flex-1 space-y-2 sm:space-y-3">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF8A2B]">
                    <Lightbulb className="w-4 h-4" />
                    <span>Big Idea First</span>
                  </div>
                  <h2 className="font-display text-lg sm:text-2xl font-bold text-[#F6F1EB]">
                    {b.analogyHeadline}
                  </h2>
                  <p className="text-sm sm:text-base text-[#E7DFD7] leading-relaxed">
                    <InlineCodeText text={b.analogyBody} />
                  </p>
                </div>

                <div className="rounded-2xl border border-[#FF7A18]/25 bg-[#0D0B0A] p-3 sm:p-4 flex items-center justify-center shrink-0">
                  <LessonAnalogyVisual kind={b.analogyVisual} />
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setBStep('example')}
                  className="ember-button w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer"
                >
                  <span>See a Tiny Example</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </section>
          )}

          {/* Step 2: Tiny Example */}
          {bStep === 'example' && (
            <section className="forge-card p-4 sm:p-7 space-y-4 sm:space-y-5">
              <div className="space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider text-[#FF8A2B]">
                  Step 2 · Look Closely
                </div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#F6F1EB]">
                  Tiny Example
                </h2>
              </div>

              <CodeEditor value={b.tinyExampleCode} readOnly compact fileName="example.py" language="python" />

              <div className="rounded-2xl border border-white/[0.08] bg-[#100E0C] p-4 text-sm text-[#E7DFD7] leading-relaxed">
                <InlineCodeText text={b.tinyExampleCaption} />
              </div>

              {b.tinyExampleAnnotations && b.tinyExampleAnnotations.length > 0 && (
                <ul className="space-y-2 text-xs sm:text-sm text-[#C7BDB4]">
                  {b.tinyExampleAnnotations.map((note, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-[#141210] px-3.5 py-2.5"
                    >
                      <span className="font-mono-tech text-[#FF8A2B] font-bold">#{idx + 1}</span>
                      <InlineCodeText text={note} />
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setBStep('analogy')}
                  className="px-4 py-2 rounded-xl border border-white/[0.1] text-xs font-semibold text-[#C7BDB4] hover:text-white cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setBStep('predict')}
                  className="ember-button inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer"
                >
                  <span>Predict the Output</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </section>
          )}

          {/* Step 3: Predict Output */}
          {bStep === 'predict' && (
            <section className="forge-card p-5 sm:p-7 space-y-5">
              <div className="space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider text-[#FF8A2B]">
                  Step 3 · Think Like Python
                </div>
                <h2 className="font-display text-xl font-bold text-[#F6F1EB]">
                  What will Python show?
                </h2>
              </div>

              <PredictOutputCard
                prompt={b.predictPrompt}
                code={b.predictCode}
                options={b.predictOptions}
                correctIndex={b.predictCorrectIndex}
                explanation={b.predictExplanation}
                wrongFeedback={b.predictWrongFeedback}
                solved={predictSolved}
                onSolved={() => setPredictSolved(true)}
                actionLabel="Build It →"
                onAction={() => setBStep('build')}
              />

              <div className="flex items-center justify-start">
                <button
                  type="button"
                  onClick={() => setBStep('example')}
                  className="px-4 py-2 rounded-xl border border-white/[0.1] text-xs font-semibold text-[#C7BDB4] hover:text-white cursor-pointer"
                >
                  Back
                </button>
              </div>
            </section>
          )}

          {/* Step 4: Interactive Build (Fill / Tap / Reorder) */}
          {bStep === 'build' && (
            <section className="forge-card p-5 sm:p-7 space-y-5">
              <div className="space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider text-[#FF8A2B]">
                  Step 4 · Put the Pieces Together
                </div>
                <h2 className="font-display text-xl font-bold text-[#F6F1EB]">
                  Warm-up Puzzle
                </h2>
              </div>

              <InteractiveBuildCard
                exercise={b.buildExercise}
                seedKey={item.id}
                solved={buildSolved}
                onSolved={() => setBuildSolved(true)}
                actionLabel="Write 1–3 Lines →"
                onAction={() => setBStep('write')}
              />

              <div className="flex items-center justify-start">
                <button
                  type="button"
                  onClick={() => setBStep('predict')}
                  className="px-4 py-2 rounded-xl border border-white/[0.1] text-xs font-semibold text-[#C7BDB4] hover:text-white cursor-pointer"
                >
                  Back
                </button>
              </div>
            </section>
          )}

          {/* Step 5: Safe Practice Box (1-3 Lines + Immediate Visible Output) */}
          {bStep === 'write' && (
            <section className="forge-card p-4 sm:p-7 space-y-4 sm:space-y-5">
              <div className="space-y-1.5 sm:space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[#FF8A2B]">
                  Step 5 · Your Turn to Write Code
                </div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#F6F1EB]">
                  Try It Yourself
                </h2>
                <p className="text-sm sm:text-base text-[#E7DFD7] leading-relaxed">
                  <InlineCodeText text={b.writeStep.prompt} />
                </p>
              </div>

              {/* Wrapping Syntax Reminder — Zero Clipped Code / Zero Horizontal Scroll */}
              <div className="rounded-2xl border border-[#FF7A18]/25 bg-[#16110D] p-3 sm:p-4 space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#FFB347]">
                  Pattern Reminder
                </div>
                <pre className="font-mono-tech text-xs sm:text-[13px] text-[#FFD09B] whitespace-pre-wrap break-words leading-relaxed m-0">
                  {b.writeStep.syntaxReminder}
                </pre>
              </div>

              {/* Clean Single-File Editor Box (No Files drawer, No CLI, No JSON) */}
              <div className="h-[148px] sm:h-[220px]">
                <CodeEditor
                  value={mainCode}
                  onChange={(next) => setFiles([{ path: 'main.py', language: 'python', role: 'source', content: next }])}
                  compact
                  fileName="practice.py"
                  language="python"
                  onRunShortcut={runCode}
                />
              </div>

              {/* Action Strip */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowWriteHint((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/[0.1] bg-[#141210] text-xs font-semibold text-[#C7BDB4] hover:text-white cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-[#FF8A2B]" />
                    <span>{showWriteHint ? 'Hide Hint' : 'Need a Hint?'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={resetStarterCode}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/[0.1] bg-[#141210] text-xs font-semibold text-[#C7BDB4] hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={runCode}
                  disabled={running}
                  className="ember-button w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold cursor-pointer disabled:opacity-60"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{running ? 'Running...' : 'Run Code'}</span>
                </button>
              </div>

              {showWriteHint && (
                <div className="rounded-2xl border border-[#FF7A18]/30 bg-[#1B140F] px-4 py-3 text-xs sm:text-sm text-[#FFD09B] leading-relaxed">
                  <span className="font-semibold text-[#FF8A2B]">Hint: </span>
                  <InlineCodeText text={b.writeStep.hint} />
                </div>
              )}

              {/* ALWAYS-VISIBLE Output & Teaching Feedback */}
              <div ref={outputRef} className="rounded-2xl border border-white/[0.08] bg-[#0B0A09] p-3.5 sm:p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-mono-tech font-semibold text-[#B8AEA5]">
                    <Terminal className="w-3.5 h-3.5 text-[#FF8A2B]" />
                    Output &amp; Feedback
                  </span>
                  {execution && (
                    <span
                      className={`font-semibold ${
                        execution.ok ? 'text-[#34D399]' : 'text-[#FBBF24]'
                      }`}
                    >
                      {execution.ok
                        ? `${execution.passedCount}/${execution.totalCount} checks passed`
                        : 'Let’s adjust and run again'}
                    </span>
                  )}
                </div>

                {!execution ? (
                  <p className="text-xs text-[#9A9189]">
                    Press <strong className="text-[#F6F1EB]">Run Code</strong> to see what Python prints here.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {execution.stdout && (
                      <pre className="rounded-xl border border-white/[0.06] bg-[#13110F] p-3 font-mono-tech text-xs text-[#A7F3D0] whitespace-pre-wrap break-words m-0">
                        {execution.stdout}
                      </pre>
                    )}

                    <div
                      className={`rounded-xl border px-4 py-3 text-xs sm:text-sm leading-relaxed flex flex-wrap items-center justify-between gap-3 ${
                        execution.ok
                          ? 'border-[#34D399]/40 bg-[#064E3B]/30 text-[#D1FAE5]'
                          : 'border-[#F59E0B]/40 bg-[#451A03]/35 text-[#FDE68A]'
                      }`}
                    >
                      <div className="space-y-1 flex-1 min-w-[200px]">
                        <div className="font-semibold">
                          {execution.ok ? b.writeStep.successFeedback : 'Friendly Feedback'}
                        </div>
                        <p className="m-0">
                          {execution.ok
                            ? execution.friendlyFeedback
                            : matchedMistakeTip || execution.friendlyFeedback}
                        </p>
                      </div>

                      {execution.ok && (
                        <button
                          type="button"
                          onClick={() => setBStep('win')}
                          className="ember-button w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer shrink-0 text-center"
                        >
                          Claim +{item.xpReward} XP →
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Step 6: Celebration & XP Win */}
          {bStep === 'win' && (
            <section className="forge-card-glow p-6 sm:p-8 text-center space-y-5">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#FF7A18]/50 bg-[#FF6A00]/20 text-[#FFB347] shadow-[0_0_32px_rgba(255,106,0,0.3)]">
                <Sparkles className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#FF8A2B]">
                  Lesson Complete
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F6F1EB]">
                  {item.title}
                </h2>
                <p className="mx-auto max-w-lg text-sm sm:text-base text-[#E7DFD7] leading-relaxed">
                  {b.winMessage}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A18]/45 bg-[#FF6A00]/15 px-4 py-1.5 text-sm font-bold text-[#FFB347]">
                  <Zap className="w-4 h-4 fill-current text-[#FF7A18]" />
                  {snapshot.xp} Total XP
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#141210] px-4 py-1.5 text-sm font-semibold text-[#F6F1EB]">
                  <Flame className="w-4 h-4 text-[#FF7518]" />
                  {snapshot.streakDays}-day streak
                </span>
              </div>

              {b.jargonIntroduced && b.jargonIntroduced.length > 0 && (
                <div className="mx-auto max-w-lg rounded-2xl border border-white/[0.08] bg-[#100E0C] p-4 space-y-2">
                  <div className="text-xs font-semibold text-[#B8AEA5]">
                    Python words you now understand:
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    {b.jargonIntroduced.map((word) => (
                      <span
                        key={word}
                        className="rounded-lg border border-[#FF7A18]/30 bg-[#1B140E] px-2.5 py-1 font-mono-tech text-xs text-[#FFD09B]"
                      >
                        {word}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {nextItemMeta ? (
                  <button
                    type="button"
                    onClick={() => onSelectItem(nextItemMeta.id)}
                    className="ember-button inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold cursor-pointer"
                  >
                    <span>
                      Next: {nextItemMeta.kind === 'project' ? nextItemMeta.title : `${nextItemMeta.unitNumber}.${nextItemMeta.itemNumber} ${nextItemMeta.title}`}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenCertificates}
                    className="ember-button inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold cursor-pointer"
                  >
                    <Award className="w-4 h-4" />
                    <span>Go to Certificate Path</span>
                  </button>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // B) STUDIO MODE (Unit 7.6, Unit 8 Debug & Mini Project, Major Projects 1-3)
  // ============================================================================
  const activeOption = item.capstoneOptions
    ? item.capstoneOptions.find((o) => o.id === selectedCapstoneOptionId) || item.capstoneOptions[0]
    : null;
  const studio: StudioExerciseSpec | undefined = activeOption ? activeOption.studio : item.studio;

  if (!studio) {
    return null;
  }

  const studioTabs: Array<{ id: StudioStep; label: string }> = [
    { id: 'learn', label: '1. Learn' },
    { id: 'example', label: '2. Example' },
    { id: 'build', label: '3. Build' },
    { id: 'check', label: '4. Check' },
    { id: 'reflect', label: '5. Reflect' },
    ...(studio.debugEnabled ? [{ id: 'debug' as StudioStep, label: 'Debug' }] : []),
  ];

  // Combine editable files + read-only test preview tab ONLY inside Studio Mode
  const allStudioFiles: ProjectFile[] = [
    ...files,
    {
      path: studio.visibleTestFilePath,
      language: 'python',
      role: 'test',
      readOnly: true,
      content: studio.visibleTests,
    },
  ];
  const currentFile = allStudioFiles[activeFileIdx] || allStudioFiles[0];

  function askCoach() {
    if (!item || !studio || !mentorQuestion.trim()) return;
    setMentorBusy(true);
    try {
      const reply = generateSocraticHint({
        question: mentorQuestion,
        files,
        lastResult: execution,
        hints: studio.hints || [],
        hintIndex: Math.max(0, showStudioHintIdx),
      });
      setMentorReply(reply);
    } finally {
      setMentorBusy(false);
    }
  }

  return (
    <div className="flex-1 overflow-y-auto px-3 py-3 sm:px-6 sm:py-5 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-4 sm:space-y-5 pb-20 md:pb-10">
        {/* Top Studio Banner */}
        <div className="forge-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex flex-wrap items-center gap-2 text-xs font-medium text-[#FFB347]">
                <span className="inline-flex items-center gap-1 rounded-full border border-[#FF7A18]/35 bg-[#FF6A00]/15 px-2.5 py-0.5 font-semibold">
                  {item.kind === 'project' ? (
                    <>
                      <FolderKanban className="w-3.5 h-3.5" /> Major Project {item.itemNumber}
                    </>
                  ) : (
                    <>Unit {item.unitNumber} · {item.unitTitle}</>
                  )}
                </span>
                <span className="text-[#C7BDB4]">~{item.estimatedMinutes} min</span>
                <span className="text-[#8A817A]">Studio Mode</span>
              </div>
              <h1 className="font-display text-2xl font-bold text-[#F6F1EB]">{item.title}</h1>
              <p className="text-sm text-[#C7BDB4]">{item.subtitle}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A18]/35 bg-[#191411] px-3 py-1.5 text-xs font-bold text-[#FFB347]">
                <Zap className="w-3.5 h-3.5 fill-current text-[#FF7A18]" />+{item.xpReward} XP
              </span>
              {itemStatus === 'completed' && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#34D399]/40 bg-[#064E3B]/35 px-3 py-1.5 text-xs font-semibold text-[#A7F3D0]">
                  <Check className="w-3.5 h-3.5" />
                  Passed
                </span>
              )}
            </div>
          </div>

          {/* Capstone Choice Selector for Project 3 */}
          {item.capstoneOptions && (
            <div className="space-y-2 pt-1">
              <div className="text-xs font-semibold text-[#FFB347]">
                Choose your approved Independent Capstone track:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {item.capstoneOptions.map((opt) => {
                  const chosen = opt.id === activeOption?.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSelectCapstoneOption(opt.id)}
                      className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                        chosen
                          ? 'border-[#FF7A18] bg-[#21150E] text-[#F6F1EB]'
                          : 'border-white/[0.08] bg-[#12100E] text-[#B8AEA5] hover:border-white/25'
                      }`}
                    >
                      <div className="text-xs font-bold text-[#F6F1EB]">{opt.title}</div>
                      <div className="text-[11px] text-[#B8AEA5] mt-0.5 leading-snug">{opt.tagline}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Ordered Studio Tabs: Learn -> Example -> Build -> Check -> Reflect (+ Debug ONLY when debugEnabled) */}
          <div className="flex flex-wrap gap-2">
            {studioTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSStep(tab.id)}
                className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  sStep === tab.id
                    ? 'ember-button border-transparent text-[#140B06]'
                    : 'border-white/[0.08] bg-[#12100E] text-[#C7BDB4] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Stacked Mobile / Split Desktop Workspace */}
        <div className="flex flex-col lg:grid lg:grid-cols-12 gap-5 items-start">
          {/* Left Guide & Step Details */}
          <div className="w-full lg:col-span-5 forge-card p-5 space-y-4">
            {sStep === 'learn' && (
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF8A2B]">
                  <BookOpen className="w-4 h-4" />
                  <span>Core Idea</span>
                </div>
                <p className="text-sm text-[#E7DFD7] leading-relaxed">
                  <InlineCodeText text={studio.learnSummary} />
                </p>
                <div className="rounded-2xl border border-[#FF7A18]/25 bg-[#16110D] p-3.5 space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#FFB347]">
                    Syntax Reminder
                  </div>
                  <pre className="font-mono-tech text-xs text-[#FFD09B] whitespace-pre-wrap break-words leading-relaxed m-0">
                    {studio.syntaxReminder}
                  </pre>
                </div>
                <button
                  type="button"
                  onClick={() => setSStep('example')}
                  className="ember-button w-full py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                >
                  See Pattern Example →
                </button>
              </div>
            )}

            {sStep === 'example' && (
              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#FF8A2B]">
                  Worked Pattern
                </div>
                <div className="h-[190px]">
                  <CodeEditor value={studio.exampleCode} readOnly fileName="pattern.py" language="python" />
                </div>
                <p className="text-xs sm:text-sm text-[#C7BDB4] leading-relaxed">
                  <InlineCodeText text={studio.exampleCaption} />
                </p>
                <button
                  type="button"
                  onClick={() => setSStep(studio.debugEnabled ? 'debug' : 'build')}
                  className="ember-button w-full py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                >
                  {studio.debugEnabled ? 'Inspect Bug First →' : 'Start Building →'}
                </button>
              </div>
            )}

            {sStep === 'debug' && studio.debugEnabled && (
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FBBF24]">
                  <Wrench className="w-4 h-4" />
                  <span>Calm Debugging Guide</span>
                </div>
                <p className="text-sm text-[#E7DFD7] leading-relaxed">
                  <InlineCodeText
                    text={
                      studio.brokenStarterNote ||
                      'Press Run Checks on the right first, read the last line of the error calmly, then spot the exact line to fix.'
                    }
                  />
                </p>
                <button
                  type="button"
                  onClick={() => setSStep('build')}
                  className="ember-button w-full py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Fix in Editor →
                </button>
              </div>
            )}

            {(sStep === 'build' || sStep === 'check') && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#FF8A2B]">
                    Your Goal
                  </div>
                  <p className="text-sm font-medium text-[#F6F1EB] leading-relaxed">
                    <InlineCodeText text={studio.objective} />
                  </p>
                </div>

                <ol className="space-y-2 text-xs sm:text-sm text-[#E7DFD7]">
                  {studio.instructions.map((stepText, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-[#12100E] px-3 py-2.5"
                    >
                      <span className="font-mono-tech text-xs font-bold text-[#FF8A2B] shrink-0">
                        {idx + 1}.
                      </span>
                      <InlineCodeText text={stepText} />
                    </li>
                  ))}
                </ol>

                {studio.hints.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setShowStudioHintIdx((i) => (i + 1 >= studio.hints.length ? -1 : i + 1))
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/[0.1] bg-[#141210] text-xs font-semibold text-[#FFB347] cursor-pointer"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>
                        {showStudioHintIdx < 0
                          ? `Show Hint (1/${studio.hints.length})`
                          : showStudioHintIdx + 1 < studio.hints.length
                          ? `Next Hint (${showStudioHintIdx + 2}/${studio.hints.length})`
                          : 'Hide Hints'}
                      </span>
                    </button>
                    {showStudioHintIdx >= 0 && (
                      <div className="rounded-xl border border-[#FF7A18]/30 bg-[#1B140F] p-3 text-xs text-[#FFD09B] leading-relaxed">
                        <InlineCodeText text={studio.hints[showStudioHintIdx]} />
                      </div>
                    )}
                  </div>
                )}

                {/* Free Mentor Q&A */}
                <div className="border-t border-white/[0.08] pt-3 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#C7BDB4]">
                    <MessageSquare className="w-3.5 h-3.5 text-[#FF8A2B]" />
                    <span>Ask Learning Guide (Free)</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={mentorQuestion}
                      onChange={(e) => setMentorQuestion(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && askCoach()}
                      placeholder="Ask why a check failed..."
                      className="flex-1 min-w-0 rounded-xl border border-white/[0.1] bg-[#0B0A09] px-3 py-2 text-xs text-[#F6F1EB] outline-none focus:border-[#FF7A18]"
                    />
                    <button
                      type="button"
                      disabled={mentorBusy}
                      onClick={askCoach}
                      className="px-3 py-2 rounded-xl border border-[#FF7A18]/40 bg-[#FF6A00]/20 text-xs font-bold text-[#FFB347] cursor-pointer shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {mentorReply && (
                    <div className="rounded-xl border border-white/[0.08] bg-[#100E0C] p-3 text-xs text-[#E7DFD7] leading-relaxed space-y-1">
                      <div className="font-semibold text-[#FFB347]">{mentorReply.headline}</div>
                      <p className="m-0">{mentorReply.diagnosticObservation}</p>
                      {mentorReply.guidingQuestions[0] && (
                        <p className="m-0 text-[#FFD09B]">{mentorReply.guidingQuestions[0]}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {sStep === 'reflect' && (
              <div className="space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-[#FF8A2B]">
                  Step 5 · Reflect &amp; Solidify
                </div>
                <p className="text-sm text-[#E7DFD7] leading-relaxed">{studio.reflectPrompt}</p>
                <textarea
                  value={reflectNotes}
                  onChange={(e) => setReflectNotes(e.target.value)}
                  rows={4}
                  placeholder="Write 1 sentence explaining what clicked in your own words..."
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0B0A09] p-3 text-xs text-[#F6F1EB] outline-none focus:border-[#FF7A18]"
                />
                {nextItemMeta ? (
                  <button
                    type="button"
                    onClick={() => onSelectItem(nextItemMeta.id)}
                    className="ember-button w-full py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Continue to {nextItemMeta.title} →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenCertificates}
                    className="ember-button w-full py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Proceed to Monitored Assessment →
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Right Editor + Output Console */}
          <div className="w-full lg:col-span-7 space-y-4">
            <div className="forge-card p-4 space-y-3">
              {/* Studio File Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {allStudioFiles.map((f, idx) => (
                    <button
                      key={f.path}
                      type="button"
                      onClick={() => setActiveFileIdx(idx)}
                      className={`px-3 py-1.5 rounded-lg border font-mono-tech text-xs cursor-pointer transition-colors ${
                        activeFileIdx === idx
                          ? 'border-[#FF7A18]/60 bg-[#FF6A00]/20 text-[#FFD09B] font-semibold'
                          : 'border-white/[0.08] bg-[#12100E] text-[#B8AEA5] hover:text-white'
                      }`}
                    >
                      {f.path} {f.readOnly ? '(tests)' : ''}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={resetStarterCode}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/[0.1] bg-[#141210] text-xs text-[#C7BDB4] hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => saveFiles()}
                    disabled={saving}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/[0.1] bg-[#141210] text-xs text-[#C7BDB4] hover:text-white cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{savedNotice ? 'Saved' : 'Save'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSStep('check');
                      runCode();
                    }}
                    disabled={running}
                    className="ember-button inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{running ? 'Running...' : 'Run Checks'}</span>
                  </button>
                </div>
              </div>

              <div className="h-[310px]">
                <CodeEditor
                  value={currentFile.content}
                  readOnly={Boolean(currentFile.readOnly)}
                  fileName={currentFile.path}
                  language="python"
                  onRunShortcut={runCode}
                  onChange={(next) => {
                    if (currentFile.readOnly) return;
                    setFiles((prev) =>
                      prev.map((f) => (f.path === currentFile.path ? { ...f, content: next } : f))
                    );
                  }}
                />
              </div>
            </div>

            {/* Always-Visible Output & Test Results */}
            <div ref={outputRef} className="forge-card p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-mono-tech font-semibold text-[#C7BDB4]">
                  <Terminal className="w-3.5 h-3.5 text-[#FF8A2B]" />
                  Output &amp; Test Checks
                </span>
                {execution && (
                  <span className={execution.ok ? 'font-bold text-[#34D399]' : 'font-semibold text-[#FBBF24]'}>
                    {execution.passedCount}/{execution.totalCount} passed
                  </span>
                )}
              </div>

              {!execution ? (
                <p className="text-xs text-[#9A9189] m-0">
                  Press <strong className="text-[#F6F1EB]">Run Checks</strong> to execute your code and inspect test output here.
                </p>
              ) : (
                <div className="space-y-3">
                  {execution.stdout && (
                    <pre className="rounded-xl border border-white/[0.06] bg-[#0B0A09] p-3 font-mono-tech text-xs text-[#A7F3D0] whitespace-pre-wrap break-words m-0">
                      {execution.stdout}
                    </pre>
                  )}

                  <div
                    className={`rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm ${
                      execution.ok
                        ? 'border-[#34D399]/40 bg-[#064E3B]/30 text-[#D1FAE5]'
                        : 'border-[#F59E0B]/40 bg-[#451A03]/35 text-[#FDE68A]'
                    }`}
                  >
                    {execution.friendlyFeedback}
                  </div>

                  {execution.tests.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {execution.tests.map((t, i) => (
                        <div
                          key={`${t.name}-${i}`}
                          className={`rounded-xl border px-3 py-2 text-xs ${
                            t.passed
                              ? 'border-[#34D399]/25 bg-[#064E3B]/20 text-[#D1FAE5]'
                              : 'border-[#F59E0B]/30 bg-[#451A03]/25 text-[#FDE68A]'
                          }`}
                        >
                          <div className="font-semibold">
                            {t.passed ? '✓' : '✗'} {t.hidden ? 'Hidden check' : t.name}
                          </div>
                          {!t.passed && (t.friendlyHint || t.message) && (
                            <div className="text-[11px] mt-0.5 text-[#FCD34D]">
                              {t.friendlyHint || t.message}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {execution.ok && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setSStep('reflect')}
                        className="ember-button px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                      >
                        Reflect &amp; Continue →
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
