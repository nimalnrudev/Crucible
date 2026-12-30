import type { User } from '@supabase/supabase-js';
import {
  ORDERED_LESSON_IDS,
  PROJECT_IDS,
  TOTAL_LESSONS,
  TOTAL_PROJECTS,
} from '../data/courses/courseStructure.ts';
import { supabase } from './supabase.ts';
import type {
  CrucibleProfileState,
  ItemProgressRecord,
  PublicCertificateLookupResult,
  VerificationCertificate,
} from '../types/curriculum.ts';
import { localTodayYmd, type StoredDemoProgress } from '../state/demoStorage.ts';

interface LessonProgressRow {
  lesson_id: string;
  status: 'in_progress' | 'completed';
  xp_awarded: number;
  attempts: number;
  completed_at: string | null;
  updated_at: string;
}

interface ProjectProgressRow {
  project_id: string;
  status: 'in_progress' | 'completed';
  completed_at: string | null;
  updated_at: string;
}

interface UserActivityRow {
  activity_date: string;
  xp_earned: number;
}

interface CertificateRow {
  id: string;
  verification_code: string;
  course: string;
  score: number | null;
  issued_at: string;
  revoked_at: string | null;
}

function addDaysYmd(ymd: string, delta: number): string {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return dt.toISOString().slice(0, 10);
}

/**
 * Derive current streak purely from distinct calendar activity_date rows.
 * Counts consecutive days ending today (or yesterday if not practiced today yet).
 */
export function computeStreakFromDates(dates: string[]): number {
  if (dates.length === 0) return 0;
  const distinct = new Set(dates.map((d) => d.slice(0, 10)));
  const today = localTodayYmd();
  const yesterday = addDaysYmd(today, -1);

  let cursor = distinct.has(today) ? today : distinct.has(yesterday) ? yesterday : null;
  if (!cursor) return 0;

  let streak = 0;
  while (cursor && distinct.has(cursor)) {
    streak++;
    cursor = addDaysYmd(cursor, -1);
  }
  return streak;
}

function deriveHandle(displayName: string, email?: string): string {
  const base = (displayName || email?.split('@')[0] || 'learner')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 20);
  return base || 'learner';
}

export function resolveUserDisplayName(user: User): string {
  const candidates = [
    user.user_metadata?.display_name,
    user.user_metadata?.full_name,
    user.user_metadata?.name,
    user.user_metadata?.user_name,
    user.user_metadata?.preferred_username,
    typeof user.user_metadata?.given_name === 'string' &&
    typeof user.user_metadata?.family_name === 'string'
      ? `${user.user_metadata.given_name} ${user.user_metadata.family_name}`
      : user.user_metadata?.given_name,
  ];
  for (const raw of candidates) {
    if (typeof raw === 'string' && raw.trim()) {
      return raw.trim();
    }
  }
  return user.email?.split('@')[0] || 'Crucible Learner';
}

export function createFallbackProfileFromUser(user: User): CrucibleProfileState {
  const displayName = resolveUserDisplayName(user);
  const capstoneKey = `crucible:capstone:${user.id}`;
  const savedCapstone =
    typeof localStorage !== 'undefined' ? localStorage.getItem(capstoneKey) || 'cap-habit' : 'cap-habit';
  return {
    learner: {
      id: user.id,
      fullName: displayName,
      handle: deriveHandle(displayName, user.email),
      email: user.email,
      cohortLabel: 'Python Basics · Supabase Account',
      isDemo: false,
    },
    xp: 0,
    streakDays: 0,
    activityDates: [],
    timeDecayOffsetDays: 0,
    selectedCapstoneOptionId: savedCapstone,
    assessmentUnlocked: false,
    assessmentPassed: false,
    assessmentPaid: false,
    assessmentScorePct: 0,
    progress: {},
    certificate: null,
    syncRevision: 1,
    lastSyncedFrom: 'profile',
  };
}

export async function loadUserProfileFromSupabase(user: User): Promise<CrucibleProfileState> {
  const fallbackName = resolveUserDisplayName(user);

  const [profileRes, lessonsRes, projectsRes, activityRes, certRes] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, display_name, created_at')
      .eq('id', user.id)
      .maybeSingle(),
    supabase
      .from('lesson_progress')
      .select('lesson_id, status, xp_awarded, attempts, completed_at, updated_at')
      .eq('user_id', user.id),
    supabase
      .from('project_progress')
      .select('project_id, status, completed_at, updated_at')
      .eq('user_id', user.id),
    supabase
      .from('user_activity')
      .select('activity_date, xp_earned')
      .eq('user_id', user.id)
      .order('activity_date', { ascending: false }),
    supabase
      .from('certificates')
      .select('id, verification_code, course, score, issued_at, revoked_at')
      .eq('user_id', user.id)
      .is('revoked_at', null)
      .order('issued_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  if (lessonsRes.error) throw lessonsRes.error;
  if (projectsRes.error) throw projectsRes.error;
  if (activityRes.error) throw activityRes.error;

  let displayName = (profileRes.data?.display_name || '').trim() || fallbackName;

  // Ensure profile row exists cleanly if auth signup trigger hasn't fired yet
  if (!profileRes.data && !profileRes.error) {
    const ins = await supabase
      .from('profiles')
      .upsert({ id: user.id, display_name: displayName }, { onConflict: 'id' })
      .select('display_name')
      .maybeSingle();
    if (ins.data?.display_name) {
      displayName = ins.data.display_name;
    }
  }

  const lessonRows = (lessonsRes.data || []) as LessonProgressRow[];
  const projectRows = (projectsRes.data || []) as ProjectProgressRow[];
  const activityRows = (activityRes.data || []) as UserActivityRow[];
  const certRow = (certRes.data as CertificateRow | null) || null;

  const progress: Record<string, ItemProgressRecord> = {};
  let totalXp = 0;

  for (const r of lessonRows) {
    const completed = r.status === 'completed';
    const lastMs = Date.parse(r.updated_at) || Date.now();
    const ageDays = (Date.now() - lastMs) / (86400 * 1000);
    totalXp += Number(r.xp_awarded || 0);
    progress[r.lesson_id] = {
      itemId: r.lesson_id,
      completed,
      attempts: Number(r.attempts || 0),
      lastPracticedAt: lastMs,
      rustLevel: completed && ageDays > 7 ? Math.min(100, Math.round((ageDays - 7) * 5)) : 0,
      reviewCount: 0,
      bestScorePct: completed ? 100 : 0,
      completedAt: r.completed_at,
    };
  }

  for (const p of projectRows) {
    const completed = p.status === 'completed';
    const lastMs = Date.parse(p.updated_at) || Date.now();
    progress[p.project_id] = {
      itemId: p.project_id,
      completed,
      attempts: completed ? 1 : 0,
      lastPracticedAt: lastMs,
      rustLevel: 0,
      reviewCount: 0,
      bestScorePct: completed ? 100 : 0,
      completedAt: p.completed_at,
    };
  }

  const activityDates = activityRows.map((a) => a.activity_date);
  const streakDays = computeStreakFromDates(activityDates);

  const lessonsDone = ORDERED_LESSON_IDS.filter((id) => progress[id]?.completed).length;
  const projectsDone = PROJECT_IDS.filter((id) => progress[id]?.completed).length;
  const assessmentUnlocked = lessonsDone >= TOTAL_LESSONS && projectsDone >= TOTAL_PROJECTS;

  const certificate: VerificationCertificate | null = certRow
    ? {
        id: certRow.id,
        slug: certRow.verification_code,
        recipientName: displayName,
        recipientHandle: deriveHandle(displayName, user.email),
        courseTitle: certRow.course,
        scorePct: Number(certRow.score ?? 100),
        issuedAt: certRow.issued_at,
        xpTotal: totalXp,
        signatureSha256: certRow.id.replace(/-/g, ''),
        telemetry: {
          lessonsCompleted: lessonsDone,
          projectsCompleted: projectsDone,
          hiddenTestsPassed: 0,
          hiddenTestsTotal: 0,
          completionSeconds: 0,
        },
      }
    : null;

  const capstoneKey = `crucible:capstone:${user.id}`;
  const savedCapstone = localStorage.getItem(capstoneKey) || 'cap-habit';

  return {
    learner: {
      id: user.id,
      fullName: displayName,
      handle: deriveHandle(displayName, user.email),
      email: user.email,
      cohortLabel: 'Python Basics · Supabase Synced',
      isDemo: false,
    },
    xp: totalXp,
    streakDays,
    activityDates,
    timeDecayOffsetDays: 0,
    selectedCapstoneOptionId: savedCapstone,
    assessmentUnlocked,
    assessmentPassed: Boolean(certificate),
    assessmentPaid: Boolean(certificate),
    assessmentScorePct: certificate?.scorePct ?? 0,
    progress,
    certificate,
    syncRevision: 1,
    lastSyncedFrom: 'profile',
  };
}

export async function updateDisplayNameInSupabase(userId: string, displayName: string): Promise<void> {
  const clean = displayName.trim();
  if (!clean) return;
  const { error } = await supabase
    .from('profiles')
    .upsert({ id: userId, display_name: clean }, { onConflict: 'id' });
  if (error) throw error;
}

async function addDailyActivityXp(userId: string, xpAdded: number): Promise<void> {
  const today = localTodayYmd();
  const existing = await supabase
    .from('user_activity')
    .select('xp_earned')
    .eq('user_id', userId)
    .eq('activity_date', today)
    .maybeSingle();

  if (existing.error) throw existing.error;
  const nextXp = Number(existing.data?.xp_earned || 0) + Math.max(0, xpAdded);

  const up = await supabase
    .from('user_activity')
    .upsert(
      {
        user_id: userId,
        activity_date: today,
        xp_earned: nextXp,
      },
      { onConflict: 'user_id,activity_date' }
    );
  if (up.error) throw up.error;
}

export async function saveLessonProgressToSupabase(params: {
  userId: string;
  lessonId: string;
  passed: boolean;
  xpReward: number;
  existingRecord?: ItemProgressRecord;
}): Promise<void> {
  const { userId, lessonId, passed, xpReward, existingRecord } = params;
  const nowIso = new Date().toISOString();
  const alreadyCompleted = Boolean(existingRecord?.completed);
  const nextAttempts = (existingRecord?.attempts ?? 0) + 1;
  const completedNow = passed || alreadyCompleted;
  const xpAwarded = completedNow ? xpReward : 0;

  const { error } = await supabase.from('lesson_progress').upsert(
    {
      user_id: userId,
      lesson_id: lessonId,
      status: completedNow ? 'completed' : 'in_progress',
      xp_awarded: xpAwarded,
      attempts: nextAttempts,
      completed_at:
        completedNow ? existingRecord?.completedAt || nowIso : null,
      updated_at: nowIso,
    },
    { onConflict: 'user_id,lesson_id' }
  );
  if (error) throw error;

  if (passed && !alreadyCompleted) {
    await addDailyActivityXp(userId, xpReward);
  }
}

export async function saveProjectProgressToSupabase(params: {
  userId: string;
  projectId: string;
  passed: boolean;
  existingRecord?: ItemProgressRecord;
}): Promise<void> {
  const { userId, projectId, passed, existingRecord } = params;
  const nowIso = new Date().toISOString();
  const alreadyCompleted = Boolean(existingRecord?.completed);
  const completedNow = passed || alreadyCompleted;

  const { error } = await supabase.from('project_progress').upsert(
    {
      user_id: userId,
      project_id: projectId,
      status: completedNow ? 'completed' : 'in_progress',
      completed_at: completedNow ? existingRecord?.completedAt || nowIso : null,
      updated_at: nowIso,
    },
    { onConflict: 'user_id,project_id' }
  );
  if (error) throw error;

  if (passed && !alreadyCompleted) {
    await addDailyActivityXp(userId, 0);
  }
}

export async function savePracticeReviewToSupabase(params: {
  userId: string;
  lessonId: string;
  xpReward: number;
  existingRecord?: ItemProgressRecord;
}): Promise<void> {
  const { userId, lessonId, xpReward, existingRecord } = params;
  const nowIso = new Date().toISOString();
  const { error } = await supabase.from('lesson_progress').upsert(
    {
      user_id: userId,
      lesson_id: lessonId,
      status: 'completed',
      xp_awarded: xpReward,
      attempts: existingRecord?.attempts ?? 1,
      completed_at: existingRecord?.completedAt || nowIso,
      updated_at: nowIso,
    },
    { onConflict: 'user_id,lesson_id' }
  );
  if (error) throw error;
  await addDailyActivityXp(userId, 0);
}

/**
 * One-time optional merge from client-side demo mode into Supabase.
 * Strictly preserves any already-completed server rows and never overwrites them.
 */
export async function mergeDemoProgressIntoSupabase(params: {
  userId: string;
  demo: StoredDemoProgress;
  existingServerProgress: Record<string, ItemProgressRecord>;
  itemXpLookup: Record<string, number>;
}): Promise<void> {
  const { userId, demo, existingServerProgress, itemXpLookup } = params;
  let mergedXp = 0;

  for (const [itemId, demoRec] of Object.entries(demo.progress)) {
    if (!demoRec.completed) continue;
    if (existingServerProgress[itemId]?.completed) continue; // never overwrite server progress

    const nowIso = demoRec.completedAt || new Date(demoRec.lastPracticedAt || Date.now()).toISOString();

    if (PROJECT_IDS.includes(itemId as (typeof PROJECT_IDS)[number])) {
      const { error } = await supabase.from('project_progress').upsert(
        {
          user_id: userId,
          project_id: itemId,
          status: 'completed',
          completed_at: nowIso,
          updated_at: nowIso,
        },
        { onConflict: 'user_id,project_id' }
      );
      if (error) throw error;
    } else if (ORDERED_LESSON_IDS.includes(itemId)) {
      const reward = itemXpLookup[itemId] ?? 10;
      mergedXp += reward;
      const { error } = await supabase.from('lesson_progress').upsert(
        {
          user_id: userId,
          lesson_id: itemId,
          status: 'completed',
          xp_awarded: reward,
          attempts: Math.max(1, demoRec.attempts || 1),
          completed_at: nowIso,
          updated_at: nowIso,
        },
        { onConflict: 'user_id,lesson_id' }
      );
      if (error) throw error;
    }
  }

  if (mergedXp > 0 || demo.activityDates.length > 0) {
    await addDailyActivityXp(userId, mergedXp);
  }
}

export async function verifyCertificatePublicRpc(
  code: string
): Promise<PublicCertificateLookupResult | null> {
  const cleanCode = code.trim();
  if (!cleanCode) return null;

  const { data, error } = await supabase.rpc('verify_certificate', { code: cleanCode });
  if (error) throw error;

  const rows = Array.isArray(data) ? data : data ? [data] : [];
  if (rows.length === 0) return null;

  const row = rows[0] as {
    display_name: string | null;
    course: string;
    score: number | null;
    issued_at: string;
  };
  return {
    verificationCode: cleanCode,
    displayName: row.display_name || 'Crucible Learner',
    course: row.course || 'Python Basics',
    score: row.score,
    issuedAt: row.issued_at,
  };
}
