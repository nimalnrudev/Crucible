import type {
  AnalogyVisualKind,
  BeginnerLessonContent,
  InteractiveBuildExercise,
  LearningItem,
  StudioExerciseSpec,
} from '../../types/curriculum.ts';
import { PYTHON_UNITS } from './courseStructure.ts';

interface TinyLessonInput {
  id: string;
  unit: number;
  lesson: number;
  title: string;
  subtitle: string;
  minutes?: number;
  conceptTag: string;
  analogyHeadline: string;
  analogyBody: string;
  visual: AnalogyVisualKind;
  exampleCode: string;
  annotations?: string[];
  exampleCaption: string;
  predictPrompt: string;
  predictCode: string;
  predictOptions: string[];
  predictCorrectIndex: number;
  predictExplanation: string;
  predictWrongFeedback?: Record<number, string>;
  build: InteractiveBuildExercise;
  writePrompt: string;
  syntaxReminder: string;
  starterCode: string;
  hint: string;
  referenceCode: string;
  visibleTests: string;
  hiddenTests?: string;
  successFeedback: string;
  jargonIntroduced?: string[];
  commonMistakes?: Array<{ pattern: string; tip: string }>;
}

export function tinyLesson(input: TinyLessonInput): LearningItem {
  const unitSpec = PYTHON_UNITS[input.unit - 1];
  const beginner: BeginnerLessonContent = {
    analogyHeadline: input.analogyHeadline,
    analogyBody: input.analogyBody,
    analogyVisual: input.visual,
    tinyExampleCode: input.exampleCode,
    tinyExampleAnnotations: input.annotations,
    tinyExampleCaption: input.exampleCaption,
    predictPrompt: input.predictPrompt,
    predictCode: input.predictCode,
    predictOptions: input.predictOptions,
    predictCorrectIndex: input.predictCorrectIndex,
    predictExplanation: input.predictExplanation,
    predictWrongFeedback: input.predictWrongFeedback,
    buildExercise: input.build,
    writeStep: {
      prompt: input.writePrompt,
      syntaxReminder: input.syntaxReminder,
      starterCode: input.starterCode,
      hint: input.hint,
      referenceCode: input.referenceCode,
      visibleTests: input.visibleTests,
      hiddenTests: input.hiddenTests || input.visibleTests,
      successFeedback: input.successFeedback,
      commonMistakes: input.commonMistakes,
    },
    jargonIntroduced: input.jargonIntroduced,
    winMessage: input.successFeedback,
  };

  return {
    id: input.id,
    kind: 'lesson',
    unitNumber: input.unit,
    unitTitle: unitSpec.title,
    itemNumber: input.lesson,
    globalOrder: (input.unit - 1) * 6 + input.lesson,
    title: input.title,
    subtitle: input.subtitle,
    estimatedMinutes: input.minutes ?? 3,
    xpReward: 10,
    mode: 'beginner',
    contentStatus: 'complete',
    conceptTag: input.conceptTag,
    beginner,
  };
}

interface StudioLessonInput {
  id: string;
  unit: number;
  lesson: number;
  title: string;
  subtitle: string;
  minutes?: number;
  xpReward?: number;
  conceptTag: string;
  studio: StudioExerciseSpec;
}

export function studioLesson(input: StudioLessonInput): LearningItem {
  const unitSpec = PYTHON_UNITS[input.unit - 1];
  return {
    id: input.id,
    kind: 'lesson',
    unitNumber: input.unit,
    unitTitle: unitSpec.title,
    itemNumber: input.lesson,
    globalOrder: (input.unit - 1) * 6 + input.lesson,
    title: input.title,
    subtitle: input.subtitle,
    estimatedMinutes: input.minutes ?? 5,
    xpReward: input.xpReward ?? 10,
    mode: 'studio',
    contentStatus: 'complete',
    conceptTag: input.conceptTag,
    studio: input.studio,
  };
}

export const SCRIPT_TEST_HELPER = `import io
import runpy
import unittest
from contextlib import redirect_stdout
from unittest import mock

def run_script(inputs=None):
    buf = io.StringIO()
    seq = iter(inputs or [])
    def fake_input(_prompt=""):
        try:
            return str(next(seq))
        except StopIteration:
            return "test"
    with mock.patch("builtins.input", side_effect=fake_input), redirect_stdout(buf):
        ns = runpy.run_path("main.py")
    return buf.getvalue().strip(), ns
`;
