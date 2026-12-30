import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Sparkles } from 'lucide-react';
import { ITEM_INDEX_MAP, ORDERED_LESSON_IDS, PROJECT_IDS } from './data/courses/catalog.ts';
import { stripBasePath, toAppPath } from './lib/routing.ts';
import { humanizeAuthError, humanizeSyncError, supabase } from './lib/supabase.ts';
import {
  computeStreakFromDates,
  createFallbackProfileFromUser,
  loadUserProfileFromSupabase,
  mergeDemoProgressIntoSupabase,
  saveLessonProgressToSupabase,
  savePracticeReviewToSupabase,
  saveProjectProgressToSupabase,
  updateDisplayNameInSupabase,
} from './lib/supabaseStore.ts';
import { InstrumentRail } from './components/layout/InstrumentRail.tsx';
import { TelemetryHeader } from './components/layout/TelemetryHeader.tsx';
import { selectCrucibleSnapshot } from './state/crucibleModel.ts';
import {
  clearDemoProgress,
  countDemoCompleted,
  createDemoPreviewProfile,
  deriveDemoLessonXp,
  loadDemoProgress,
  localTodayYmd,
  saveDemoProgress,
  type StoredDemoProgress,
} from './state/demoStorage.ts';
import type {
  AppRoute,
  CrucibleProfileState,
  NavSection,
  SaveSyncStatus,
} from './types/curriculum.ts';

const LandingView = lazy(() =>
  import('./components/landing/LandingView.tsx').then((m) => ({ default: m.LandingView }))
);
const AuthView = lazy(() =>
  import('./components/auth/AuthView.tsx').then((m) => ({ default: m.AuthView }))
);
const VerifyCertificateView = lazy(() =>
  import('./components/verify/VerifyCertificateView.tsx').then((m) => ({
    default: m.VerifyCertificateView,
  }))
);
const PrivacyView = lazy(() =>
  import('./components/legal/PublicInfoViews.tsx').then((m) => ({ default: m.PrivacyView }))
);
const TermsView = lazy(() =>
  import('./components/legal/PublicInfoViews.tsx').then((m) => ({ default: m.TermsView }))
);
const NotFoundView = lazy(() =>
  import('./components/legal/PublicInfoViews.tsx').then((m) => ({ default: m.NotFoundView }))
);
const HomeView = lazy(() =>
  import('./components/home/HomeView.tsx').then((m) => ({ default: m.HomeView }))
);
const WorkbenchView = lazy(() =>
  import('./components/workbench/WorkbenchView.tsx').then((m) => ({ default: m.WorkbenchView }))
);
const SkillGraphView = lazy(() =>
  import('./components/graph/SkillGraphView.tsx').then((m) => ({ default: m.SkillGraphView }))
);
const FieldKitView = lazy(() =>
  import('./components/fieldkit/FieldKitView.tsx').then((m) => ({ default: m.FieldKitView }))
);
const DossierView = lazy(() =>
  import('./components/dossier/DossierView.tsx').then((m) => ({ default: m.DossierView }))
);

const VALID_SECTIONS: NavSection[] = ['home', 'lessons', 'roadmap', 'practice', 'certificates'];

function parseRoute(rawPathname: string): { route: AppRoute; verifySlug?: string } {
  const clean = stripBasePath(rawPathname).replace(/\/+$/, '') || '/';
  if (clean === '/') return { route: 'landing' };
  if (clean === '/login') return { route: 'login' };
  if (clean === '/signup' || clean === '/register') return { route: 'signup' };
  if (clean === '/forgot-password') return { route: 'forgot-password' };
  if (clean === '/reset-password') return { route: 'reset-password' };
  if (clean === '/academy') return { route: 'academy' };
  if (clean === '/privacy') return { route: 'privacy' };
  if (clean === '/terms') return { route: 'terms' };
  if (clean === '/verify') return { route: 'verify' };
  if (clean.startsWith('/verify/')) {
    return { route: 'verify', verifySlug: decodeURIComponent(clean.slice('/verify/'.length)) };
  }
  return { route: 'not-found' };
}

export function App() {
  const [routeState, setRouteState] = useState<{ route: AppRoute; verifySlug?: string }>(() =>
    parseRoute(window.location.pathname)
  );
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<CrucibleProfileState | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [pendingDemoMerge, setPendingDemoMerge] = useState<StoredDemoProgress | null>(null);
  const [mergeBusy, setMergeBusy] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SaveSyncStatus>('idle');
  const [syncErrorDetail, setSyncErrorDetail] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const pendingWritesRef = useRef<Array<() => Promise<void>>>([]);

  const snapshot = useMemo(() => (profile ? selectCrucibleSnapshot(profile) : null), [profile]);

  const [section, setSection] = useState<NavSection>(() => {
    const saved = sessionStorage.getItem('crucible:section') as NavSection | null;
    return saved && VALID_SECTIONS.includes(saved) ? saved : 'home';
  });
  const [selectedItemId, setSelectedItemId] = useState<string>(() => {
    const saved = sessionStorage.getItem('crucible:itemId');
    return saved && ITEM_INDEX_MAP[saved] ? saved : 'py-u1-1';
  });
  const [practiceItemId, setPracticeItemId] = useState<string | undefined>(undefined);

  function navigateTo(routePath: string) {
    const targetFull = toAppPath(routePath);
    if (window.location.pathname + window.location.search !== targetFull) {
      window.history.pushState({}, '', targetFull);
    }
    setRouteState(parseRoute(targetFull.split('?')[0]));
  }

  useEffect(() => {
    const onPopState = () => setRouteState(parseRoute(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    sessionStorage.setItem('crucible:section', section);
  }, [section]);

  useEffect(() => {
    sessionStorage.setItem('crucible:itemId', selectedItemId);
  }, [selectedItemId]);

  useEffect(() => {
    let active = true;

    function readUrlAuthParams(): {
      errorMsg: string;
      tokenHash: string | null;
      otpType: string | null;
    } {
      const search = new URLSearchParams(window.location.search);
      const hashStr = window.location.hash.startsWith('#')
        ? window.location.hash.slice(1)
        : window.location.hash;
      const hash = new URLSearchParams(hashStr);
      const rawErr =
        search.get('error_description') ||
        hash.get('error_description') ||
        search.get('error') ||
        hash.get('error') ||
        search.get('error_code') ||
        hash.get('error_code') ||
        '';
      const tokenHash = search.get('token_hash');
      const otpType = search.get('type');
      return {
        errorMsg: rawErr ? humanizeAuthError(rawErr) : '',
        tokenHash,
        otpType,
      };
    }

    function stripAuthParamsFromUrl() {
      const url = new URL(window.location.href);
      let changed = false;
      for (const key of ['error', 'error_code', 'error_description', 'token_hash', 'type']) {
        if (url.searchParams.has(key)) {
          url.searchParams.delete(key);
          changed = true;
        }
      }
      if (url.hash.includes('error=') || url.hash.includes('error_description=')) {
        url.hash = '';
        changed = true;
      }
      if (changed) {
        window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
      }
    }

    async function hydrateSession(userId?: string) {
      if (!userId) {
        if (!active) return;
        setProfile((prev) => (prev?.learner.isDemo ? prev : null));
        setAuthReady(true);
        return;
      }

      const { data: userRes } = await supabase.auth.getUser().catch(() => ({ data: { user: null } }));
      const authedUser = userRes?.user;
      if (!active || !authedUser) {
        if (active) setAuthReady(true);
        return;
      }

      try {
        const loaded = await loadUserProfileFromSupabase(authedUser);
        if (!active) return;
        setIsDemoMode(false);
        setAuthNotice('');
        setSyncErrorDetail('');
        setSyncStatus('saved');
        setProfile(loaded);
        const snap = selectCrucibleSnapshot(loaded);
        setSelectedItemId((prev) => (ITEM_INDEX_MAP[prev] ? prev : snap.currentItemId));

        // Offer one-time merge if user completed demo items before signing in
        const existingDemo = loadDemoProgress();
        if (countDemoCompleted(existingDemo) > 0) {
          setPendingDemoMerge(existingDemo);
        }
      } catch (err) {
        // Keep the verified user signed in even if Step 2 tables haven't been created yet or failed transiently
        if (!active) return;
        setIsDemoMode(false);
        setSyncStatus('error');
        setSyncErrorDetail(humanizeSyncError(err));
        setProfile((prev) => prev || createFallbackProfileFromUser(authedUser));
      } finally {
        if (active) setAuthReady(true);
      }
    }

    async function bootstrapAuth() {
      const urlAuth = readUrlAuthParams();
      if (urlAuth.errorMsg) {
        setAuthNotice(urlAuth.errorMsg);
        stripAuthParamsFromUrl();
      } else if (
        urlAuth.tokenHash &&
        urlAuth.otpType &&
        ['signup', 'email', 'recovery', 'magiclink', 'email_change'].includes(urlAuth.otpType)
      ) {
        const { error: otpErr } = await supabase.auth.verifyOtp({
          token_hash: urlAuth.tokenHash,
          type: urlAuth.otpType as 'signup' | 'email' | 'recovery' | 'magiclink' | 'email_change',
        });
        stripAuthParamsFromUrl();
        if (otpErr && active) {
          setAuthNotice(humanizeAuthError(otpErr));
        }
      }

      const { data, error } = await supabase.auth.getSession();
      if (error && active && !urlAuth.errorMsg) {
        setAuthNotice(humanizeAuthError(error));
        stripAuthParamsFromUrl();
      }
      await hydrateSession(data.session?.user?.id);
    }

    bootstrapAuth();

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setAuthReady(true);
        navigateTo('/reset-password');
        return;
      }
      if (event === 'SIGNED_OUT') {
        setProfile(null);
        setIsDemoMode(false);
        setPendingDemoMerge(null);
        setSyncStatus('idle');
        setSyncErrorDetail('');
        pendingWritesRef.current = [];
        return;
      }
      if (session?.user) {
        hydrateSession(session.user.id);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Protected / guest route guards
  useEffect(() => {
    if (!authReady) return;
    if (routeState.route === 'academy' && !profile) {
      navigateTo('/login');
    } else if (
      (routeState.route === 'login' ||
        routeState.route === 'signup' ||
        routeState.route === 'forgot-password') &&
      profile &&
      !isDemoMode
    ) {
      navigateTo('/academy');
    }
  }, [authReady, routeState.route, Boolean(profile), isDemoMode]);

  function startDemoPreview() {
    const demoProfile = createDemoPreviewProfile();
    setIsDemoMode(true);
    setProfile(demoProfile);
    setSyncStatus('idle');
    const snap = selectCrucibleSnapshot(demoProfile);
    setSelectedItemId(snap.currentItemId);
    setSection('home');
    navigateTo('/academy');
  }

  async function handleLogout() {
    if (isDemoMode) {
      setIsDemoMode(false);
      setProfile(null);
      setSection('home');
      navigateTo('/');
      return;
    }
    await supabase.auth.signOut().catch(() => {});
    setProfile(null);
    setSection('home');
    navigateTo('/');
  }

  async function flushWriteQueue(queue: Array<() => Promise<void>>) {
    setSyncStatus('saving');
    setSyncErrorDetail('');
    for (let i = 0; i < queue.length; i++) {
      try {
        await queue[i]();
      } catch (err) {
        pendingWritesRef.current = queue.slice(i);
        setSyncStatus('error');
        setSyncErrorDetail(humanizeSyncError(err));
        return false;
      }
    }
    pendingWritesRef.current = [];
    return true;
  }

  async function enqueueSupabaseWrite(task: () => Promise<void>) {
    const ok = await flushWriteQueue([...pendingWritesRef.current, task]);
    if (ok) {
      setSyncStatus('saved');
    }
  }

  async function retryPendingSync() {
    const queue = [...pendingWritesRef.current];
    if (queue.length > 0) {
      const ok = await flushWriteQueue(queue);
      if (!ok) return;
    } else {
      setSyncStatus('saving');
      setSyncErrorDetail('');
    }

    try {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        setSyncStatus('idle');
        return;
      }
      const refreshed = await loadUserProfileFromSupabase(data.user);
      setProfile(refreshed);
      setSyncErrorDetail('');
      setSyncStatus('saved');
    } catch (err) {
      setSyncStatus('error');
      setSyncErrorDetail(humanizeSyncError(err));
    }
  }

  async function handleRecordExecution(params: {
    itemId: string;
    kind: 'lesson' | 'project';
    passed: boolean;
    xpReward: number;
  }) {
    if (!profile) return;
    const { itemId, kind, passed, xpReward } = params;
    const existing = profile.progress[itemId];
    const now = Date.now();
    const nowIso = new Date(now).toISOString();
    const today = localTodayYmd();

    const alreadyCompleted = Boolean(existing?.completed);
    const completedNow = passed || alreadyCompleted;
    const nextRecord = {
      itemId,
      completed: completedNow,
      attempts: (existing?.attempts ?? 0) + 1,
      lastPracticedAt: now,
      rustLevel: 0,
      reviewCount: existing?.reviewCount ?? 0,
      bestScorePct: completedNow ? 100 : existing?.bestScorePct ?? 0,
      completedAt: completedNow ? existing?.completedAt || nowIso : null,
    };

    const nextProgress = { ...profile.progress, [itemId]: nextRecord };
    const nextActivityDates =
      passed && !alreadyCompleted && !profile.activityDates.includes(today)
        ? [today, ...profile.activityDates]
        : profile.activityDates;

    const derivedXp = deriveDemoLessonXp(nextProgress);
    const derivedStreak = isDemoMode
      ? nextActivityDates.length > 0
        ? 1
        : 0
      : computeStreakFromDates(nextActivityDates);
    const lessonsDone = ORDERED_LESSON_IDS.filter((id) => nextProgress[id]?.completed).length;
    const projectsDone = PROJECT_IDS.filter((id) => nextProgress[id]?.completed).length;

    const nextProfile: CrucibleProfileState = {
      ...profile,
      xp: derivedXp,
      streakDays: derivedStreak,
      activityDates: nextActivityDates,
      progress: nextProgress,
      assessmentUnlocked: lessonsDone >= 48 && projectsDone >= 3,
      syncRevision: profile.syncRevision + 1,
      lastSyncedFrom: 'lesson',
    };

    // Always preserve completion locally on screen even if network save fails
    setProfile(nextProfile);

    if (isDemoMode) {
      saveDemoProgress(nextProfile);
      return;
    }

    const userId = profile.learner.id;
    await enqueueSupabaseWrite(() =>
      kind === 'project'
        ? saveProjectProgressToSupabase({
            userId,
            projectId: itemId,
            passed,
            existingRecord: existing,
          })
        : saveLessonProgressToSupabase({
            userId,
            lessonId: itemId,
            passed,
            xpReward,
            existingRecord: existing,
          })
    );
  }

  async function handleCompleteReview(lessonId: string) {
    if (!profile) return;
    const existing = profile.progress[lessonId];
    const today = localTodayYmd();
    const nextActivityDates = profile.activityDates.includes(today)
      ? profile.activityDates
      : [today, ...profile.activityDates];
    const nextProfile: CrucibleProfileState = {
      ...profile,
      activityDates: nextActivityDates,
      streakDays: isDemoMode ? 1 : computeStreakFromDates(nextActivityDates),
      progress: {
        ...profile.progress,
        [lessonId]: {
          ...existing,
          itemId: lessonId,
          completed: true,
          lastPracticedAt: Date.now(),
          rustLevel: 0,
          reviewCount: (existing?.reviewCount ?? 0) + 1,
        },
      },
      lastSyncedFrom: 'practice',
    };
    setProfile(nextProfile);

    if (isDemoMode) {
      saveDemoProgress(nextProfile);
      return;
    }

    const reward = ITEM_INDEX_MAP[lessonId]?.xpReward ?? 10;
    await enqueueSupabaseWrite(() =>
      savePracticeReviewToSupabase({
        userId: profile.learner.id,
        lessonId,
        xpReward: reward,
        existingRecord: existing,
      })
    );
  }

  async function handleUpdateDisplayName(displayName: string) {
    if (!profile || isDemoMode) return;
    setProfile({
      ...profile,
      learner: { ...profile.learner, fullName: displayName },
    });
    await enqueueSupabaseWrite(() => updateDisplayNameInSupabase(profile.learner.id, displayName));
  }

  function handleSelectCapstoneOption(optionId: string) {
    if (!profile) return;
    const nextProfile = { ...profile, selectedCapstoneOptionId: optionId };
    setProfile(nextProfile);
    if (isDemoMode) {
      saveDemoProgress(nextProfile);
    } else {
      localStorage.setItem(`crucible:capstone:${profile.learner.id}`, optionId);
    }
  }

  async function handleConfirmMergeDemo() {
    if (!profile || !pendingDemoMerge || isDemoMode) return;
    setMergeBusy(true);
    try {
      const xpLookup = Object.fromEntries(
        ORDERED_LESSON_IDS.map((id) => [id, ITEM_INDEX_MAP[id]?.xpReward ?? 10])
      );
      await mergeDemoProgressIntoSupabase({
        userId: profile.learner.id,
        demo: pendingDemoMerge,
        existingServerProgress: profile.progress,
        itemXpLookup: xpLookup,
      });
      clearDemoProgress();
      setPendingDemoMerge(null);
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        const refreshed = await loadUserProfileFromSupabase(data.user);
        setProfile(refreshed);
      }
      setSyncStatus('saved');
    } catch {
      setSyncStatus('error');
    } finally {
      setMergeBusy(false);
    }
  }

  function handleDiscardDemo() {
    clearDemoProgress();
    setPendingDemoMerge(null);
  }

  function openLesson(itemId: string) {
    if (ITEM_INDEX_MAP[itemId]) {
      setSelectedItemId(itemId);
    }
    setSection('lessons');
  }

  function openPractice(itemId?: string) {
    setPracticeItemId(itemId);
    setSection('practice');
  }

  if (!authReady) {
    return (
      <div className="h-screen w-full app-frame flex items-center justify-center text-sm text-[#C7BDB4]">
        Loading Crucible...
      </div>
    );
  }

  const showAuthScreen =
    routeState.route === 'reset-password' ||
    ((routeState.route === 'login' ||
      routeState.route === 'signup' ||
      routeState.route === 'forgot-password') &&
      (!profile || isDemoMode));

  return (
    <Suspense
      fallback={
        <div className="h-screen w-full app-frame flex items-center justify-center text-sm text-[#C7BDB4]">
          Loading...
        </div>
      }
    >
      {routeState.route === 'landing' && (
        <LandingView
          authenticatedLearner={profile && !isDemoMode ? profile.learner : null}
          onGoAcademy={() => navigateTo('/academy')}
          onGoLogin={() => navigateTo('/login')}
          onGoSignup={() => navigateTo('/signup')}
          onDemoLogin={async () => startDemoPreview()}
          onGoVerify={(code) => navigateTo(code ? `/verify/${encodeURIComponent(code)}` : '/verify')}
          onGoPrivacy={() => navigateTo('/privacy')}
          onGoTerms={() => navigateTo('/terms')}
        />
      )}

      {showAuthScreen && (
        <AuthView
          mode={
            routeState.route === 'signup' ||
            routeState.route === 'forgot-password' ||
            routeState.route === 'reset-password'
              ? routeState.route
              : 'login'
          }
          onSwitchMode={(nextMode) => navigateTo(`/${nextMode}`)}
          onStartDemoPreview={startDemoPreview}
          onBackHome={() => navigateTo('/')}
          onResetComplete={() => navigateTo('/academy')}
          initialError={authNotice}
          onClearAuthNotice={() => setAuthNotice('')}
        />
      )}

      {routeState.route === 'verify' && (
        <VerifyCertificateView
          initialSlug={routeState.verifySlug || ''}
          onBackHome={() => navigateTo('/')}
          onOpenAcademy={() => navigateTo('/academy')}
          isAuthenticated={Boolean(profile && !isDemoMode)}
        />
      )}

      {routeState.route === 'privacy' && <PrivacyView onBackHome={() => navigateTo('/')} />}
      {routeState.route === 'terms' && <TermsView onBackHome={() => navigateTo('/')} />}

      {routeState.route === 'not-found' && (
        <NotFoundView
          onBackHome={() => navigateTo('/')}
          onOpenAcademy={() => navigateTo('/academy')}
          isAuthenticated={Boolean(profile && !isDemoMode)}
        />
      )}

      {routeState.route === 'academy' && profile && snapshot && (
        <div className="min-h-[100dvh] h-[100dvh] flex flex-col bg-[#070708] text-[#F6F1EB] overflow-hidden">
          {isDemoMode && (
            <div className="bg-[#23150B] border-b border-[#FF7A18]/40 px-3 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-xs text-[#FFD09B] flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <AlertTriangle className="w-3.5 h-3.5 text-[#FF8A2B] shrink-0" />
                <span className="truncate sm:whitespace-normal">
                  <strong>Demo preview</strong>
                  <span className="sm:hidden"> · unsaved</span>
                  <span className="hidden sm:inline"> — progress is not saved. Create a free account or log in to save XP, streak, and lessons.</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('/signup')}
                className="ember-button px-2.5 py-1 sm:px-3 rounded-lg text-[11px] font-bold cursor-pointer shrink-0"
              >
                <span className="sm:hidden">Sign Up Free</span>
                <span className="hidden sm:inline">Create Free Account</span>
              </button>
            </div>
          )}

          {pendingDemoMerge && !isDemoMode && (
            <div className="bg-[#1B140E] border-b border-[#34D399]/40 px-4 py-2.5 text-xs text-[#D1FAE5] flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#34D399] shrink-0" />
                <span>
                  Found <strong>{countDemoCompleted(pendingDemoMerge)}</strong> completed item(s) from your demo preview. Add them to your account (without overwriting server progress)?
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={mergeBusy}
                  onClick={handleConfirmMergeDemo}
                  className="ember-button px-3 py-1 rounded-lg text-[11px] font-bold cursor-pointer"
                >
                  {mergeBusy ? 'Merging...' : 'Merge Into Account'}
                </button>
                <button
                  type="button"
                  onClick={handleDiscardDemo}
                  className="px-3 py-1 rounded-lg border border-white/[0.15] text-[11px] font-semibold text-[#C7BDB4] hover:text-white cursor-pointer"
                >
                  Discard Demo
                </button>
              </div>
            </div>
          )}

          <TelemetryHeader
            snapshot={snapshot}
            activeSection={section}
            isDemoMode={isDemoMode}
            syncStatus={syncStatus}
            syncErrorDetail={syncErrorDetail}
            onRetrySync={retryPendingSync}
            onSelectSection={setSection}
            onUpdateDisplayName={handleUpdateDisplayName}
            onGoLanding={() => navigateTo('/')}
            onGoSignup={() => navigateTo('/signup')}
            onLogout={handleLogout}
          />

          {!isDemoMode && syncStatus === 'error' && syncErrorDetail && (
            <div className="bg-[#2B1406] border-b border-[#F59E0B]/40 px-4 py-2 text-xs text-[#FDE68A] flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
                <span>
                  <strong>Sync paused:</strong> {syncErrorDetail}
                </span>
              </div>
              <button
                type="button"
                onClick={retryPendingSync}
                className="rounded-lg border border-[#F59E0B]/45 bg-[#0B0A09]/70 px-2.5 py-1 text-[11px] font-semibold text-[#FDE68A] hover:bg-[#0B0A09] cursor-pointer shrink-0"
              >
                Retry Now
              </button>
            </div>
          )}

          <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
            <InstrumentRail
              activeSection={section}
              onSelectSection={setSection}
              snapshot={snapshot}
              dueReviewCount={snapshot.dueReviewIds.length}
            />

            <main className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden order-1 md:order-2">
              {section === 'home' && (
                <HomeView
                  snapshot={snapshot}
                  onOpenLesson={openLesson}
                  onOpenPractice={openPractice}
                  onSelectSection={setSection}
                />
              )}

              {section === 'lessons' && (
                <WorkbenchView
                  itemId={ITEM_INDEX_MAP[selectedItemId] ? selectedItemId : snapshot.currentItemId}
                  snapshot={snapshot}
                  selectedCapstoneOptionId={profile.selectedCapstoneOptionId}
                  onSelectCapstoneOption={handleSelectCapstoneOption}
                  onSelectItem={(itemId) => {
                    if (ITEM_INDEX_MAP[itemId]) setSelectedItemId(itemId);
                  }}
                  onRecordExecution={handleRecordExecution}
                  onOpenCertificates={() => setSection('certificates')}
                />
              )}

              {section === 'roadmap' && (
                <SkillGraphView
                  snapshot={snapshot}
                  selectedItemId={ITEM_INDEX_MAP[selectedItemId] ? selectedItemId : snapshot.currentItemId}
                  onSelectItem={setSelectedItemId}
                  onOpenLesson={openLesson}
                  onOpenPractice={(id) => openPractice(id)}
                  onSelectSection={setSection}
                />
              )}

              {section === 'practice' && (
                <FieldKitView
                  snapshot={snapshot}
                  initialItemId={practiceItemId}
                  onCompleteReview={handleCompleteReview}
                  onOpenLesson={openLesson}
                />
              )}

              {section === 'certificates' && (
                <DossierView
                  snapshot={snapshot}
                  isDemoMode={isDemoMode}
                  onUpdateDisplayName={handleUpdateDisplayName}
                  onOpenLesson={openLesson}
                  onOpenVerify={(slug) => navigateTo(`/verify/${encodeURIComponent(slug)}`)}
                />
              )}
            </main>
          </div>
        </div>
      )}
    </Suspense>
  );
}

export default App;
