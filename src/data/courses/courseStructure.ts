import type { LearnerIdentity, UnitSpec } from '../../types/curriculum.ts';

export const CRUCIBLE_BRAND_NAME = 'Crucible';
export const CRUCIBLE_MOTTO = 'made by learners, forged in the crucible';
export const COURSE_TITLE = 'Python Basics';
export const FREE_LEARNING_PROMISE =
  'Learn free. Pay only for the monitored assessment and verified certificate.';
export const ASSESSMENT_PRICE_USD = '$19';
export const ASSESSMENT_FEE_DISPLAY = 'Monitored Assessment + Verified Certificate (60 min · 6 tasks · 70% pass · $19 once)';

export const DEFAULT_LEARNER: LearnerIdentity = {
  id: 'learner-demo-1',
  fullName: 'Nimal Perera',
  handle: 'nimal',
  email: 'nimal@crucible.dev',
  cohortLabel: 'First-Year Python · Batch A',
  isDemo: true,
};

export const PYTHON_UNITS: UnitSpec[] = [
  {
    unitNumber: 1,
    title: 'First Steps',
    subtitle: 'Store and show values — variables, print(), words vs numbers, and Profile Card',
    lessonIds: ['py-u1-1', 'py-u1-2', 'py-u1-3', 'py-u1-4', 'py-u1-5', 'py-u1-6'],
  },
  {
    unitNumber: 2,
    title: 'Numbers, Text & Input',
    subtitle: 'Calculate and talk to the user — maths, f-strings, input(), int(), and Age Calculator',
    lessonIds: ['py-u2-1', 'py-u2-2', 'py-u2-3', 'py-u2-4', 'py-u2-5', 'py-u2-6'],
  },
  {
    unitNumber: 3,
    title: 'Decisions',
    subtitle: 'Make programs choose — True/False, if/else, elif chains, and/or, and Grade Checker',
    lessonIds: ['py-u3-1', 'py-u3-2', 'py-u3-3', 'py-u3-4', 'py-u3-5', 'py-u3-6'],
  },
  {
    unitNumber: 4,
    title: 'Lists',
    subtitle: 'Keep many things in order — lists, [0] indexing, append/remove, len/in, and To-Do List',
    lessonIds: ['py-u4-1', 'py-u4-2', 'py-u4-3', 'py-u4-4', 'py-u4-5', 'py-u4-6'],
  },
  {
    unitNumber: 5,
    title: 'Loops',
    subtitle: 'Repeat without copy-pasting — for loops, range(), totals, while, break, and Score Averager',
    lessonIds: ['py-u5-1', 'py-u5-2', 'py-u5-3', 'py-u5-4', 'py-u5-5', 'py-u5-6'],
  },
  {
    unitNumber: 6,
    title: 'Dictionaries',
    subtitle: 'Store labelled data — key-value shelves, .items(), tallies, and Expense Tracker v1',
    lessonIds: ['py-u6-1', 'py-u6-2', 'py-u6-3', 'py-u6-4', 'py-u6-5', 'py-u6-6'],
  },
  {
    unitNumber: 7,
    title: 'Functions',
    subtitle: 'Package steps into recipes — def, parameters, return values, and Mini Quiz Game',
    lessonIds: ['py-u7-1', 'py-u7-2', 'py-u7-3', 'py-u7-4', 'py-u7-5', 'py-u7-6'],
  },
  {
    unitNumber: 8,
    title: 'Errors & Final Project',
    subtitle: 'Read errors calmly, fix NameError / SyntaxError / TypeError, and build Mini Expense Tracker',
    lessonIds: ['py-u8-1', 'py-u8-2', 'py-u8-3', 'py-u8-4', 'py-u8-5', 'py-u8-6'],
  },
];

export const PROJECT_IDS = ['proj-1', 'proj-2', 'proj-3'] as const;

export const TOTAL_LESSONS = 48;
export const TOTAL_PROJECTS = 3;
export const TOTAL_CURRICULUM_STEPS = TOTAL_LESSONS + TOTAL_PROJECTS; // 51

export const ORDERED_LESSON_IDS: string[] = PYTHON_UNITS.flatMap((u) => u.lessonIds);
export const ORDERED_ALL_IDS: string[] = [...ORDERED_LESSON_IDS, ...PROJECT_IDS];
