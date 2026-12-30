import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { api } from './api/client.ts';
import { ITEM_INDEX_MAP } from './data/courses/catalog.ts';
import { InstrumentRail } from './components/layout/InstrumentRail.tsx';
import { TelemetryHeader } from './components/layout/TelemetryHeader.tsx';
import { selectCrucibleSnapshot } from './state/crucibleModel.ts';
import type { AppRoute, CrucibleProfileState, NavSection } from './types/curriculum.ts';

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
const AccountSettingsModal = lazy(() =>
  import('./components/account/AccountSettingsModal.tsx').then((m) => ({
    default: m.AccountSettingsModal,
  }))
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

function parseRoute(pathname: string): { route: AppRoute; verifySlug?: string } {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return { route: 'landing' };
  if (clean === '/login') return { route: 'login' };
  if (clean === '/signup' || clean === '/register') return { route: 'signup' };
  if (clean === '/forgot-password') return { route: 'forgot-password' };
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
  const [sessionChecked, setSessionChecked] = useState(false);
  const [profile, setProfile] = useState<CrucibleProfileState | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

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

  function navigateTo(pathname: string) {
    if (window.location.pathname + window.location.search !== pathname) {
      window.history.pushState({}, '', pathname);
    }
    setRouteState(parseRoute(pathname.split('?')[0]));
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
    let cancelled = false;
    api
      .getSession()
      .then((res) => {
        if (cancelled) return;
        if (res.authenticated && res.profile) {
          setProfile(res.profile);
          const snap = selectCrucibleSnapshot(res.profile);
          setSelectedItemId((prev) => (ITEM_INDEX_MAP[prev] ? prev : snap.currentItemId));
        } else {
          setProfile(null);
        }
      })
      .catch(() => {
        if (!cancelled) setProfile(null);
      })
      .finally(() => {
        if (!cancelled) setSessionChecked(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!sessionChecked) return;
    if (routeState.route === 'academy' && !profile) {
      navigateTo('/login');
    } else if (
      (routeState.route === 'login' ||
        routeState.route === 'signup' ||
        routeState.route === 'forgot-password') &&
      profile
    ) {
      navigateTo('/academy');
    }
  }, [sessionChecked, routeState.route, Boolean(profile)]);

  function handleAuthenticated(nextProfile: CrucibleProfileState) {
    setProfile(nextProfile);
    const snap = selectCrucibleSnapshot(nextProfile);
    setSelectedItemId(snap.currentItemId);
    setSection('home');
    navigateTo('/academy');
  }

  async function handleDemoLogin() {
    const res = await api.demoLogin();
    handleAuthenticated(res.profile);
  }

  async function handleLogout() {
    await api.logout().catch(() => {});
    setProfile(null);
    setSettingsOpen(false);
    setSection('home');
    navigateTo('/');
  }

  async function handleResetProgress() {
    const res = await api.resetProgress();
    setProfile(res.profile);
    const snap = selectCrucibleSnapshot(res.profile);
    setSelectedItemId(snap.currentItemId);
    setSection('home');
  }

  async function updateProfile(patch: Record<string, unknown>) {
    const updated = await api.patchProfile(patch).catch(() => null);
    if (updated) {
      setProfile(updated);
    }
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

  if (!sessionChecked) {
    return (
      <div className="h-screen w-full app-frame flex items-center justify-center text-sm text-[#C7BDB4]">
        Loading Crucible...
      </div>
    );
  }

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
          authenticatedLearner={profile ? profile.learner : null}
          onGoAcademy={() => navigateTo('/academy')}
          onGoLogin={() => navigateTo('/login')}
          onGoSignup={() => navigateTo('/signup')}
          onDemoLogin={handleDemoLogin}
          onGoVerify={(slug) => navigateTo(slug ? `/verify/${encodeURIComponent(slug)}` : '/verify')}
          onGoPrivacy={() => navigateTo('/privacy')}
          onGoTerms={() => navigateTo('/terms')}
        />
      )}

      {(routeState.route === 'login' ||
        routeState.route === 'signup' ||
        routeState.route === 'forgot-password') &&
        !profile && (
          <AuthView
            mode={routeState.route}
            onSwitchMode={(nextMode) =>
              navigateTo(
                nextMode === 'signup'
                  ? '/signup'
                  : nextMode === 'forgot-password'
                  ? '/forgot-password'
                  : '/login'
              )
            }
            onAuthenticated={handleAuthenticated}
            onBackHome={() => navigateTo('/')}
          />
        )}

      {routeState.route === 'verify' && (
        <VerifyCertificateView
          initialSlug={routeState.verifySlug || ''}
          onBackHome={() => navigateTo('/')}
          onOpenAcademy={() => navigateTo('/academy')}
          isAuthenticated={Boolean(profile)}
        />
      )}

      {routeState.route === 'privacy' && <PrivacyView onBackHome={() => navigateTo('/')} />}
      {routeState.route === 'terms' && <TermsView onBackHome={() => navigateTo('/')} />}

      {routeState.route === 'not-found' && (
        <NotFoundView
          onBackHome={() => navigateTo('/')}
          onOpenAcademy={() => navigateTo('/academy')}
          isAuthenticated={Boolean(profile)}
        />
      )}

      {routeState.route === 'academy' && profile && snapshot && (
        <div className="min-h-screen h-screen flex flex-col bg-[#070708] text-[#F6F1EB] overflow-hidden">
          <TelemetryHeader
            snapshot={snapshot}
            activeSection={section}
            timeDecayOffsetDays={profile.timeDecayOffsetDays}
            onSelectSection={setSection}
            onUpdateProfile={updateProfile}
            onResetProgress={handleResetProgress}
            onGoLanding={() => navigateTo('/')}
            onOpenSettings={() => setSettingsOpen(true)}
            onLogout={handleLogout}
          />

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
                  onSelectCapstoneOption={(optionId) => {
                    updateProfile({ selectedCapstoneOptionId: optionId });
                  }}
                  onSelectItem={(itemId) => {
                    if (ITEM_INDEX_MAP[itemId]) setSelectedItemId(itemId);
                  }}
                  onProfileUpdate={setProfile}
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
                  onProfileUpdate={setProfile}
                  onOpenLesson={openLesson}
                />
              )}

              {section === 'certificates' && (
                <DossierView
                  snapshot={snapshot}
                  paymentReceipt={profile.paymentReceipt}
                  onProfileUpdate={setProfile}
                  onUpdateProfile={updateProfile}
                  onOpenLesson={openLesson}
                  onOpenVerify={(slug) => navigateTo(`/verify/${encodeURIComponent(slug)}`)}
                />
              )}
            </main>
          </div>

          {settingsOpen && (
            <AccountSettingsModal
              profile={profile}
              onProfileUpdate={setProfile}
              onClose={() => setSettingsOpen(false)}
            />
          )}
        </div>
      )}
    </Suspense>
  );
}

export default App;
