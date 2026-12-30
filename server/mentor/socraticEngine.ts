import type { ProjectFile, RunExecutionResult } from '../../src/types/curriculum.ts';

export interface SocraticResponse {
  refusedSolutionRequest: boolean;
  headline: string;
  guidingQuestions: string[];
  diagnosticObservation: string;
  edgeCasePrompt: string;
}

const SOLUTION_REQUEST_RE =
  /\b(give|write|show|tell|send)\b.*\b(answer|solution|code|fix|patch|complete)\b|just solve|do it for me/i;

export function generateSocraticHint(params: {
  question: string;
  files: ProjectFile[];
  lastResult?: RunExecutionResult | null;
  hints: string[];
  hintIndex: number;
}): SocraticResponse {
  const { question, files, lastResult, hints, hintIndex } = params;
  const refusedSolutionRequest = SOLUTION_REQUEST_RE.test(question);
  const allCode = files.map((f) => f.content).join('\n');

  let diagnosticObservation = 'Compare your current code carefully against the step instructions and example.';
  if (/def\s+\w+\([^)]*\)\s*\n/.test(allCode)) {
    diagnosticObservation = 'Make sure your `def ...():` line ends with a colon `:` cleanly.';
  } else if (/return\s+0|return\s+\[\]|return\s+\{\}|return\s+False|return\s+""/.test(allCode)) {
    diagnosticObservation =
      'Notice the starter placeholder `return` is still present — replace it with your real calculation.';
  } else if (lastResult && !lastResult.ok && lastResult.friendlyFeedback) {
    diagnosticObservation = lastResult.friendlyFeedback;
  }

  const targetedHint = hints[hintIndex % Math.max(1, hints.length)] || 'Break the problem into small 1-line steps.';

  return {
    refusedSolutionRequest,
    headline: refusedSolutionRequest
      ? 'GUIDED HINT // Let’s think through this together first'
      : 'FRIENDLY NUDGE // Step-by-step clue',
    guidingQuestions: [targetedHint],
    diagnosticObservation,
    edgeCasePrompt: 'Check empty lists (`[]`), zero (`0`), or boundary equality (`>=` vs `>`) if tests fail.',
  };
}
