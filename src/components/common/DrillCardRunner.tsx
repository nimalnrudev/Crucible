import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Check, HelpCircle, RotateCcw, Sparkles } from 'lucide-react';
import type { InteractiveBuildExercise } from '../../types/curriculum.ts';
import { CodeEditor } from '../workbench/CodeEditor.tsx';

function deterministicShuffle(lines: string[], seedStr: string): string[] {
  if (lines.length <= 1) return [...lines];
  const indexed = lines.map((line, i) => ({ line, i }));
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  const copy = [...indexed];
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  // Guarantee shuffled order isn't already identical to target when >1 line
  const sameOrder = copy.every((item, idx) => item.i === idx);
  if (sameOrder) {
    const first = copy.shift()!;
    copy.push(first);
  }
  return copy.map((x) => x.line);
}

interface PredictOutputCardProps {
  prompt: string;
  code: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  wrongFeedback?: Record<number, string>;
  solved: boolean;
  onSolved: () => void;
  actionLabel?: string;
  onAction?: () => void;
}

export function PredictOutputCard({
  prompt,
  code,
  options,
  correctIndex,
  explanation,
  wrongFeedback,
  solved,
  onSolved,
  actionLabel = 'Continue',
  onAction,
}: PredictOutputCardProps) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(solved ? correctIndex : null);

  useEffect(() => {
    setSelectedIdx(solved ? correctIndex : null);
  }, [code, prompt, solved, correctIndex]);

  function pickOption(idx: number) {
    setSelectedIdx(idx);
    if (idx === correctIndex && !solved) {
      onSolved();
    }
  }

  const isCorrect = selectedIdx === correctIndex || solved;
  const activeWrongTip =
    selectedIdx !== null && selectedIdx !== correctIndex
      ? wrongFeedback?.[selectedIdx] ||
        'Look closely at quotes, values, or comparison operators line by line, then try another option.'
      : null;

  return (
    <div className="space-y-3.5 sm:space-y-4">
      <CodeEditor value={code} readOnly compact fileName="predict.py" language="python" />

      <div className="space-y-2.5">
        <div className="text-sm font-semibold text-[#F6F1EB]">{prompt}</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {options.map((opt, idx) => {
            const letter = String.fromCharCode(65 + idx);
            const selected = selectedIdx === idx;
            const optionRight = selected && idx === correctIndex;
            const optionWrong = selected && idx !== correctIndex;

            return (
              <button
                key={`${letter}-${opt}`}
                type="button"
                onClick={() => pickOption(idx)}
                className={`flex items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FF8A2B] ${
                  optionRight
                    ? 'border-[#34D399]/65 bg-[#064E3B]/35 text-[#F6F1EB]'
                    : optionWrong
                    ? 'border-[#F59E0B]/65 bg-[#451A03]/45 text-[#FDE68A]'
                    : 'border-white/[0.1] bg-[#13110F] text-[#E7DFD7] hover:border-[#FF7A18]/50 hover:bg-[#191512]'
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono-tech text-xs font-bold ${
                    optionRight
                      ? 'border-[#34D399] bg-[#10B981]/25 text-[#A7F3D0]'
                      : optionWrong
                      ? 'border-[#F59E0B] bg-[#F59E0B]/20 text-[#FDE68A]'
                      : 'border-white/[0.12] bg-[#0B0A09] text-[#FFB347]'
                  }`}
                >
                  {optionRight ? <Check className="w-3.5 h-3.5" /> : letter}
                </span>
                <span className="font-mono-tech text-xs sm:text-[13px] break-words whitespace-pre-wrap leading-snug">
                  {opt}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {activeWrongTip && !isCorrect && (
        <div
          role="status"
          className="rounded-2xl border border-[#F59E0B]/40 bg-[#451A03]/35 px-4 py-3 text-xs sm:text-sm text-[#FDE68A] flex items-start gap-2.5 leading-relaxed"
        >
          <HelpCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#FBBF24]" />
          <div>
            <span className="font-semibold text-[#FCD34D]">Not quite yet — try again: </span>
            {activeWrongTip}
          </div>
        </div>
      )}

      {isCorrect && (
        <div
          role="status"
          className="rounded-2xl border border-[#34D399]/40 bg-[#064E3B]/30 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#D1FAE5] leading-relaxed flex-1 min-w-[200px]">
            <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-[#34D399]" />
            <div>
              <span className="font-semibold text-[#6EE7B7]">Exactly right! </span>
              {explanation}
            </div>
          </div>
          {onAction && (
            <button
              type="button"
              onClick={onAction}
              className="ember-button w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-bold cursor-pointer shrink-0 text-center"
            >
              {actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

interface InteractiveBuildCardProps {
  exercise: InteractiveBuildExercise;
  seedKey: string;
  solved: boolean;
  onSolved: () => void;
  actionLabel?: string;
  onAction?: () => void;
}

export function InteractiveBuildCard({
  exercise,
  seedKey,
  solved,
  onSolved,
  actionLabel = 'Continue',
  onAction,
}: InteractiveBuildCardProps) {
  const expectedTokens = exercise.expectedTokens ?? [];
  const tokenPool = exercise.tokenPool ?? [];
  const correctLines = exercise.correctLines ?? [];

  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [orderedLines, setOrderedLines] = useState<string[]>(() =>
    exercise.kind === 'reorder' ? deterministicShuffle(correctLines, seedKey) : []
  );
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(
    solved ? { ok: true, msg: exercise.explanation } : null
  );

  useEffect(() => {
    setPickedIndices([]);
    setOrderedLines(exercise.kind === 'reorder' ? deterministicShuffle(correctLines, seedKey) : []);
    setFeedback(solved ? { ok: true, msg: exercise.explanation } : null);
  }, [seedKey, exercise.kind]);

  function addPoolToken(poolIdx: number) {
    if (feedback?.ok) return;
    const maxSlots = expectedTokens.length;
    if (pickedIndices.includes(poolIdx) || pickedIndices.length >= maxSlots) return;
    setPickedIndices((prev) => [...prev, poolIdx]);
    setFeedback(null);
  }

  function removeSlot(slotPos: number) {
    if (feedback?.ok) return;
    setPickedIndices((prev) => prev.filter((_, i) => i !== slotPos));
    setFeedback(null);
  }

  function moveLine(idx: number, delta: -1 | 1) {
    if (feedback?.ok) return;
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= orderedLines.length) return;
    const next = [...orderedLines];
    const tmp = next[idx];
    next[idx] = next[nextIdx];
    next[nextIdx] = tmp;
    setOrderedLines(next);
    setFeedback(null);
  }

  function resetAttempt() {
    setPickedIndices([]);
    if (exercise.kind === 'reorder') {
      setOrderedLines(deterministicShuffle(correctLines, seedKey));
    }
    setFeedback(null);
  }

  function checkAnswer() {
    if (exercise.kind === 'reorder') {
      const matches =
        orderedLines.length === correctLines.length &&
        orderedLines.every((line, i) => line === correctLines[i]);
      if (matches) {
        setFeedback({ ok: true, msg: exercise.explanation });
        if (!solved) onSolved();
      } else {
        setFeedback({
          ok: false,
          msg: 'Check the top-to-bottom flow — Python reads every line from line 1 downward. Try moving the setup line first.',
        });
      }
      return;
    }

    const chosenTokens = pickedIndices.map((poolIdx) => tokenPool[poolIdx]);
    if (chosenTokens.length < expectedTokens.length) {
      setFeedback({
        ok: false,
        msg: `Fill all ${expectedTokens.length} spot${expectedTokens.length > 1 ? 's' : ''} above before checking.`,
      });
      return;
    }

    const matches = expectedTokens.every((tok, i) => chosenTokens[i] === tok);
    if (matches) {
      setFeedback({ ok: true, msg: exercise.explanation });
      if (!solved) onSolved();
    } else {
      setFeedback({
        ok: false,
        msg: 'Almost there! Tap any filled spot to clear it and swap the pieces around.',
      });
    }
  }

  // Render fill-in-the-blank template with clickable slot chips
  const templateParts = (exercise.codeTemplate || '').split('___');

  return (
    <div className="space-y-4">
      <div className="text-sm font-semibold text-[#F6F1EB]">{exercise.prompt}</div>

      {exercise.kind === 'fill' && (
        <div className="rounded-2xl border border-white/[0.08] bg-[#0B0A09] p-4 font-mono-tech text-xs sm:text-sm text-[#F6F1EB] leading-loose whitespace-pre-wrap break-words">
          {templateParts.map((part, idx) => (
            <span key={idx}>
              <span>{part}</span>
              {idx < templateParts.length - 1 && (
                <button
                  type="button"
                  onClick={() => pickedIndices[idx] !== undefined && removeSlot(idx)}
                  className={`inline-flex items-center min-w-[72px] justify-center px-2.5 py-0.5 mx-1 rounded-lg border text-xs align-middle transition-colors cursor-pointer ${
                    pickedIndices[idx] !== undefined
                      ? 'border-[#FF7A18]/65 bg-[#FF6A00]/20 text-[#FFD09B] font-semibold'
                      : 'border-dashed border-white/25 bg-[#151210] text-[#8A817A]'
                  }`}
                >
                  {pickedIndices[idx] !== undefined ? tokenPool[pickedIndices[idx]] : 'tap token'}
                </button>
              )}
            </span>
          ))}
        </div>
      )}

      {exercise.kind === 'tap' && (
        <div className="rounded-2xl border border-white/[0.08] bg-[#0B0A09] p-4 space-y-2">
          {exercise.codeTemplate && (
            <div className="text-xs text-[#A89E96]">{exercise.codeTemplate}</div>
          )}
          <div className="min-h-[46px] rounded-xl border border-white/[0.08] bg-[#13110F] px-3 py-2 flex flex-wrap items-center gap-1.5 font-mono-tech text-xs sm:text-sm">
            {pickedIndices.length === 0 ? (
              <span className="text-[#8A817A]">Tap pieces below in order...</span>
            ) : (
              pickedIndices.map((poolIdx, pos) => (
                <button
                  key={`${poolIdx}-${pos}`}
                  type="button"
                  onClick={() => removeSlot(pos)}
                  className="px-2.5 py-1 rounded-lg border border-[#FF7A18]/60 bg-[#FF6A00]/20 text-[#FFD09B] font-semibold cursor-pointer hover:bg-[#FF6A00]/30"
                  title="Tap to remove"
                >
                  {tokenPool[poolIdx]}
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {exercise.kind !== 'reorder' && (
        <div className="flex flex-wrap gap-2">
          {tokenPool.map((tok, poolIdx) => {
            const used = pickedIndices.includes(poolIdx);
            return (
              <button
                key={`${tok}-${poolIdx}`}
                type="button"
                disabled={used || Boolean(feedback?.ok)}
                onClick={() => addPoolToken(poolIdx)}
                className={`px-3.5 py-2 rounded-xl border font-mono-tech text-xs sm:text-sm transition-colors ${
                  used
                    ? 'border-white/[0.04] bg-[#0D0B0A] text-[#5B534C] cursor-default'
                    : 'border-white/[0.12] bg-[#161311] text-[#F6F1EB] hover:border-[#FF7A18]/60 hover:bg-[#1D1713] cursor-pointer'
                }`}
              >
                {tok}
              </button>
            );
          })}
        </div>
      )}

      {exercise.kind === 'reorder' && (
        <div className="space-y-2">
          {orderedLines.map((lineText, idx) => (
            <div
              key={`${idx}-${lineText}`}
              className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.1] bg-[#0B0A09] px-3.5 py-2.5"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono-tech text-xs text-[#8A817A] shrink-0">
                  {idx + 1}.
                </span>
                <code className="font-mono-tech text-xs sm:text-sm text-[#FFD09B] whitespace-pre-wrap break-words">
                  {lineText}
                </code>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  disabled={idx === 0 || Boolean(feedback?.ok)}
                  onClick={() => moveLine(idx, -1)}
                  aria-label="Move line up"
                  className="p-1.5 rounded-lg border border-white/[0.1] bg-[#151210] text-[#E7DFD7] disabled:opacity-35 cursor-pointer hover:border-[#FF7A18]/50"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === orderedLines.length - 1 || Boolean(feedback?.ok)}
                  onClick={() => moveLine(idx, 1)}
                  aria-label="Move line down"
                  className="p-1.5 rounded-lg border border-white/[0.1] bg-[#151210] text-[#E7DFD7] disabled:opacity-35 cursor-pointer hover:border-[#FF7A18]/50"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={checkAnswer}
          className="ember-button px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
        >
          Check Order
        </button>
        {!feedback?.ok && (
          <button
            type="button"
            onClick={resetAttempt}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/[0.1] bg-[#141210] text-xs font-semibold text-[#C7BDB4] hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {feedback && (
        <div
          role="status"
          className={`rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm leading-relaxed ${
            feedback.ok
              ? 'border-[#34D399]/40 bg-[#064E3B]/30 text-[#D1FAE5]'
              : 'border-[#F59E0B]/40 bg-[#451A03]/35 text-[#FDE68A]'
          }`}
        >
          <div className="flex items-start gap-2.5 flex-1 min-w-[200px]">
            {feedback.ok ? (
              <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-[#34D399]" />
            ) : (
              <HelpCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#FBBF24]" />
            )}
            <span>{feedback.msg}</span>
          </div>
          {feedback.ok && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="ember-button w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-bold cursor-pointer shrink-0 text-center"
            >
              {actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
