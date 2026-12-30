import type { LearningItem, StudioExerciseSpec } from '../../types/curriculum.ts';
import { CAPSTONE_OPTIONS, PYTHON_PROJECTS } from './projects.ts';
import { UNITS_1_TO_4 } from './units1to4.ts';
import { UNITS_5_TO_8 } from './units5to8.ts';

export const PYTHON_LESSONS: LearningItem[] = [...UNITS_1_TO_4, ...UNITS_5_TO_8];
export { PYTHON_PROJECTS, CAPSTONE_OPTIONS };

export const ALL_ITEMS: LearningItem[] = [...PYTHON_LESSONS, ...PYTHON_PROJECTS];

export const ALL_ITEMS_MAP: Record<string, LearningItem> = Object.fromEntries(
  ALL_ITEMS.map((item) => [item.id, item])
);

export const MONITORED_ASSESSMENT: StudioExerciseSpec = {
  learnSummary:
    'Complete the 6 core tasks below using only Python Basics (Units 1–8 concepts: variables, numbers, decisions, lists, loops, dictionaries, functions — no external libraries). Pass standard is 70%+, unaided.',
  exampleCode: `def average_marks(marks):\n    if not marks:\n        return 0\n    return sum(marks) / len(marks)`,
  exampleCaption: 'Write clean functions handling empty inputs and exact boundaries safely.',
  objective:
    'Complete clean_list(items), grade_band(score), sum_above(nums, limit), total_by_label(entries), and top_label(entries) inside assessment.py.',
  instructions: [
    'Task 1 & 2 (Strings/Lists): clean_list(items) trims spaces, lowercases each non-empty string, and skips blank entries.',
    'Task 3 (Decisions): grade_band(score) returns "A" (>=90), "B" (>=75), "C" (>=40), else "Fail".',
    'Task 4 (List + Loop): sum_above(nums, limit) totals numbers strictly greater than limit.',
    'Task 5 & 6 (Dictionary + Functions): total_by_label(entries) totals amounts per category dict, and top_label(entries) returns the highest category or None when empty.',
  ],
  syntaxReminder: 'Only Python Basics syntax is needed — avoid external libraries or advanced shortcuts.',
  hints: [],
  reflectPrompt: 'You completed the monitored Python Basics assessment.',
  files: [
    {
      path: 'assessment.py',
      language: 'python',
      role: 'source',
      content: `def clean_list(items):
    # Trim spaces, lowercase, skip blank entries, keep order
    return []

def grade_band(score):
    # "A" (>=90), "B" (>=75), "C" (>=40), else "Fail"
    return "Fail"

def sum_above(nums, limit):
    # Sum numbers strictly > limit
    return 0

def total_by_label(entries):
    # entries is list of {"label": str, "amount": int} -> return {label: sum}
    return {}

def top_label(entries):
    # Return label with highest total spending, or None if entries empty
    return None
`,
    },
  ],
  visibleTestFilePath: 'test_assessment.py',
  visibleTests: `import unittest
from assessment import clean_list, grade_band, sum_above, total_by_label, top_label

class TestAssessment(unittest.TestCase):
    def test_clean_and_grade(self):
        self.assertEqual(clean_list(["  Nimal ", "", "  MAYA"]), ["nimal", "maya"])
        self.assertEqual(grade_band(90), "A")
        self.assertEqual(grade_band(75), "B")
        self.assertEqual(grade_band(39), "Fail")

    def test_loops_and_dicts(self):
        self.assertEqual(sum_above([10, 25, 30], 20), 55)
        entries = [{"label": "tea", "amount": 20}, {"label": "bus", "amount": 50}, {"label": "tea", "amount": 40}]
        self.assertEqual(total_by_label(entries), {"tea": 60, "bus": 50})
        self.assertEqual(top_label(entries), "tea")
`,
  hiddenTests: `import unittest
from assessment import clean_list, sum_above, total_by_label, top_label

class TestAssessmentHidden(unittest.TestCase):
    def test_empty_inputs(self):
        self.assertEqual(clean_list(["   ", ""]), [])
        self.assertEqual(sum_above([], 10), 0)
        self.assertEqual(total_by_label([]), {})
        self.assertIsNone(top_label([]))
`,
  referencePatch: {
    'assessment.py': `def clean_list(items):
    cleaned = []
    for raw in items:
        word = raw.strip().lower()
        if word:
            cleaned.append(word)
    return cleaned

def grade_band(score):
    if score >= 90:
        return "A"
    if score >= 75:
        return "B"
    if score >= 40:
        return "C"
    return "Fail"

def sum_above(nums, limit):
    total = 0
    for n in nums:
        if n > limit:
            total = total + n
    return total

def total_by_label(entries):
    totals = {}
    for entry in entries:
        label = entry["label"]
        totals[label] = totals.get(label, 0) + entry["amount"]
    return totals

def top_label(entries):
    if not entries:
        return None
    totals = total_by_label(entries)
    best = None
    best_amt = -1
    for label, amt in totals.items():
        if amt > best_amt:
            best_amt = amt
            best = label
    return best
`,
  },
};
