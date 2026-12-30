import type {
  CrucibleProfileState,
  ProgressStatus,
  UnitSpec,
  VerificationCertificate,
} from '../types/curriculum.ts';
import {
  COURSE_TITLE,
  CRUCIBLE_MOTTO,
  DEFAULT_LEARNER,
  FREE_LEARNING_PROMISE,
  ORDERED_ALL_IDS,
  ORDERED_LESSON_IDS,
  PROJECT_IDS,
  PYTHON_UNITS,
  TOTAL_CURRICULUM_STEPS,
  TOTAL_LESSONS,
  TOTAL_PROJECTS,
} from '../data/courses/courseStructure.ts';

export interface UnitSnapshot {
  unit: UnitSpec;
  completedLessons: number;
  totalLessons: number;
  status: ProgressStatus;
}

export interface CrucibleSnapshot {
  courseTitle: string;
  motto: string;
  freePromise: string;
  learner: CrucibleProfileState['learner'];
  xp: number;
  streakDays: number;
  lessonsCompleted: number;
  lessonsTotal: number;
  projectsCompleted: number;
  projectsTotal: number;
  totalCompletedSteps: number;
  totalSteps: number;
  overallProgressPct: number;
  currentItemId: string;
  allCourseWorkDone: boolean;
  unitSnapshots: UnitSnapshot[];
  statusFor: (itemId: string) => ProgressStatus;
  dueReviewIds: string[];
  learnedIds: string[];
  assessmentStatus: 'locked' | 'ready' | 'passed';
  assessmentPaid: boolean;
  certificate: VerificationCertificate | null;
}

export function createDefaultProfile(): CrucibleProfileState {
  const now = Date.now();
  const dayMs = 86400 * 1000;
  return {
    learner: { ...DEFAULT_LEARNER },
    xp: 20,
    streakDays: 2,
    activityDates: [],
    timeDecayOffsetDays: 0,
    selectedCapstoneOptionId: 'cap-habit',
    assessmentUnlocked: false,
    assessmentPassed: false,
    assessmentPaid: false,
    assessmentScorePct: 0,
    progress: {
      'py-u1-1': {
        itemId: 'py-u1-1',
        completed: true,
        attempts: 1,
        lastPracticedAt: now - 10 * dayMs,
        rustLevel: 15,
        reviewCount: 0,
        bestScorePct: 100,
      },
      'py-u1-2': {
        itemId: 'py-u1-2',
        completed: true,
        attempts: 1,
        lastPracticedAt: now - 1 * dayMs,
        rustLevel: 0,
        reviewCount: 0,
        bestScorePct: 100,
      },
    },
    certificate: null,
    syncRevision: 1,
    lastSyncedFrom: 'lesson',
  };
}

export function selectCrucibleSnapshot(profile: CrucibleProfileState): CrucibleSnapshot {
  const completedLessonIds = ORDERED_LESSON_IDS.filter((id) => profile.progress[id]?.completed);
  const completedProjectIds = PROJECT_IDS.filter((id) => profile.progress[id]?.completed);
  const lessonsCompleted = completedLessonIds.length;
  const projectsCompleted = completedProjectIds.length;
  const totalCompletedSteps = lessonsCompleted + projectsCompleted;
  const overallProgressPct = Math.round((totalCompletedSteps / TOTAL_CURRICULUM_STEPS) * 100);

  const firstIncompleteId =
    ORDERED_ALL_IDS.find((id) => !profile.progress[id]?.completed) ??
    PROJECT_IDS[PROJECT_IDS.length - 1];

  const allCourseWorkDone = lessonsCompleted >= TOTAL_LESSONS && projectsCompleted >= TOTAL_PROJECTS;

  function statusFor(itemId: string): ProgressStatus {
    if (profile.progress[itemId]?.completed) return 'completed';
    if (!allCourseWorkDone && itemId === firstIncompleteId) return 'current';
    return 'locked';
  }

  const unitSnapshots: UnitSnapshot[] = PYTHON_UNITS.map((unit) => {
    const completedLessons = unit.lessonIds.filter((id) => profile.progress[id]?.completed).length;
    const hasCurrent = unit.lessonIds.some((id) => statusFor(id) === 'current');
    const unitStatus: ProgressStatus =
      completedLessons === unit.lessonIds.length
        ? 'completed'
        : hasCurrent || completedLessons > 0
        ? 'current'
        : 'locked';
    return {
      unit,
      completedLessons,
      totalLessons: unit.lessonIds.length,
      status: unitStatus,
    };
  });

  // Spaced review pulls strictly from already-learned lessons, prioritizing decayed or oldest practiced
  const learnedIds = [...completedLessonIds];
  const dueReviewIds = [...learnedIds].sort((a, b) => {
    const ra = profile.progress[a]?.rustLevel ?? 0;
    const rb = profile.progress[b]?.rustLevel ?? 0;
    if (rb !== ra) return rb - ra;
    return (profile.progress[a]?.lastPracticedAt ?? 0) - (profile.progress[b]?.lastPracticedAt ?? 0);
  });

  const assessmentStatus: CrucibleSnapshot['assessmentStatus'] = profile.assessmentPassed
    ? 'passed'
    : allCourseWorkDone
    ? 'ready'
    : 'locked';

  return {
    courseTitle: COURSE_TITLE,
    motto: CRUCIBLE_MOTTO,
    freePromise: FREE_LEARNING_PROMISE,
    learner: profile.learner,
    xp: profile.xp,
    streakDays: profile.streakDays,
    lessonsCompleted,
    lessonsTotal: TOTAL_LESSONS,
    projectsCompleted,
    projectsTotal: TOTAL_PROJECTS,
    totalCompletedSteps,
    totalSteps: TOTAL_CURRICULUM_STEPS,
    overallProgressPct,
    currentItemId: firstIncompleteId,
    allCourseWorkDone,
    unitSnapshots,
    statusFor,
    dueReviewIds,
    learnedIds,
    assessmentStatus,
    assessmentPaid: profile.assessmentPaid,
    certificate: profile.certificate,
  };
}
