import { ITEM_INDEX_MAP, ORDERED_LESSON_IDS } from '../data/courses/catalog.ts';
import type { CrucibleProfileState, ItemProgressRecord } from '../types/curriculum.ts';

const DEMO_STORAGE_KEY = 'crucible:demo-progress-v1';

export interface StoredDemoProgress {
  progress: Record<string, ItemProgressRecord>;
  activityDates: string[];
  selectedCapstoneOptionId: string;
}

export function localTodayYmd(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function loadDemoProgress(): StoredDemoProgress | null {
  try {
    const raw = sessionStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredDemoProgress;
    if (!parsed || typeof parsed.progress !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveDemoProgress(profile: CrucibleProfileState): void {
  try {
    const payload: StoredDemoProgress = {
      progress: profile.progress,
      activityDates: profile.activityDates,
      selectedCapstoneOptionId: profile.selectedCapstoneOptionId,
    };
    sessionStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage limits
  }
}

export function clearDemoProgress(): void {
  try {
    sessionStorage.removeItem(DEMO_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function countDemoCompleted(demo: StoredDemoProgress | null): number {
  if (!demo) return 0;
  return Object.values(demo.progress).filter((p) => p.completed).length;
}

export function deriveDemoLessonXp(progress: Record<string, ItemProgressRecord>): number {
  return ORDERED_LESSON_IDS.reduce((sum, id) => {
    if (!progress[id]?.completed) return sum;
    return sum + (ITEM_INDEX_MAP[id]?.xpReward ?? 10);
  }, 0);
}

export function createDemoPreviewProfile(existing?: StoredDemoProgress | null): CrucibleProfileState {
  const stored = existing ?? loadDemoProgress();
  const progress = stored?.progress ?? {};
  const activityDates = stored?.activityDates ?? [];
  const xp = deriveDemoLessonXp(progress);

  return {
    learner: {
      id: 'demo-preview',
      fullName: 'Demo Learner',
      handle: 'demo',
      cohortLabel: 'Demo preview — unsaved',
      isDemo: true,
    },
    xp,
    streakDays: activityDates.length > 0 ? 1 : 0,
    activityDates,
    timeDecayOffsetDays: 0,
    selectedCapstoneOptionId: stored?.selectedCapstoneOptionId || 'cap-habit',
    assessmentUnlocked: false,
    assessmentPassed: false,
    assessmentPaid: false,
    assessmentScorePct: 0,
    progress,
    certificate: null,
    syncRevision: 1,
    lastSyncedFrom: 'profile',
  };
}
