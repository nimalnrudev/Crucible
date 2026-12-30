import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Cloud,
  Flame,
  Home as HomeIcon,
  LogOut,
  RotateCcw,
  SlidersHorizontal,
  UserCheck,
  Zap,
} from 'lucide-react';
import type { NavSection, SaveSyncStatus } from '../../types/curriculum.ts';
import type { CrucibleSnapshot } from '../../state/crucibleModel.ts';
import { CrucibleLogo } from '../common/ForgeArtwork.tsx';

interface TelemetryHeaderProps {
  snapshot: CrucibleSnapshot;
  activeSection: NavSection;
  isDemoMode: boolean;
  syncStatus: SaveSyncStatus;
  syncErrorDetail?: string;
  onRetrySync: () => void;
  onSelectSection: (s: NavSection) => void;
  onUpdateDisplayName: (displayName: string) => Promise<void>;
  onGoLanding: () => void;
  onGoSignup: () => void;
  onLogout: () => Promise<void>;
}

const SECTION_TITLES: Record<NavSection, string> = {
  home: 'Home',
  lessons: 'Python Basics Lessons',
  roadmap: 'Course Roadmap',
  practice: 'Spaced Practice',
  certificates: 'Verified Certificate',
};

export function TelemetryHeader({
  snapshot,
  activeSection,
  isDemoMode,
  syncStatus,
  syncErrorDetail,
  onRetrySync,
  onSelectSection,
  onUpdateDisplayName,
  onGoLanding,
  onGoSignup,
  onLogout,
}: TelemetryHeaderProps) {
  const [controlsOpen, setControlsOpen] = useState(false);
  const [nameInput, setNameInput] = useState(snapshot.learner.fullName);

  const dueCount = snapshot.dueReviewIds.length;

  return (
    <header className="relative z-30 flex min-h-[50px] sm:min-h-[60px] shrink-0 select-none items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0B0A09]/95 px-3 py-1.5 backdrop-blur-xl sm:px-5">
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          onClick={() => onSelectSection('home')}
          className="group flex min-w-0 items-center gap-2 cursor-pointer md:hidden"
          title="Return to Home"
        >
          <CrucibleLogo className="w-7 h-7 shrink-0" />
          <div className="text-left min-w-0">
            <div className="font-display text-[15px] font-bold leading-tight tracking-tight text-[#F6F1EB]">
              Crucible<span className="text-[#FF7A18]">.</span>
            </div>
            <div className="hidden sm:block text-[9.5px] leading-tight text-[#C7BDB4]">
              {snapshot.motto}
            </div>
          </div>
        </button>

        <div className="hidden min-w-0 items-center gap-2.5 text-xs md:flex">
          <span className="inline-flex h-2 w-2 rounded-full bg-[#FF7A18] shadow-[0_0_8px_rgba(255,106,0,0.65)]" />
          <span className="truncate font-display text-sm font-bold text-[#F6F1EB]">
            {SECTION_TITLES[activeSection]}
          </span>
          <span className="hidden lg:inline text-xs text-[#C7BDB4]">
            · Python Basics ({snapshot.lessonsCompleted}/{snapshot.lessonsTotal})
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
        {/* Live Save Sync Status */}
        {!isDemoMode && syncStatus !== 'idle' && (
          syncStatus === 'error' ? (
            <button
              type="button"
              onClick={onRetrySync}
              className="inline-flex items-center gap-1 rounded-full border border-[#F59E0B]/55 bg-[#451A03]/70 px-2.5 py-1 text-[11px] font-semibold text-[#FDE68A] hover:bg-[#451A03] cursor-pointer"
              title={syncErrorDetail || 'Last save failed — click to retry'}
            >
              <AlertTriangle className="w-3 h-3 text-[#FBBF24]" />
              <span>Couldn't save — Retry</span>
            </button>
          ) : (
            <span
              className={`hidden sm:inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                syncStatus === 'saving'
                  ? 'border-white/[0.1] bg-[#141210] text-[#FFD09B]'
                  : 'border-[#34D399]/30 bg-[#064E3B]/25 text-[#A7F3D0]'
              }`}
            >
              {syncStatus === 'saving' ? (
                <Cloud className="w-3 h-3 animate-pulse" />
              ) : (
                <Check className="w-3 h-3" />
              )}
              <span>{syncStatus === 'saving' ? 'Saving...' : 'Saved'}</span>
            </span>
          )
        )}

        {dueCount > 0 && (
          <button
            onClick={() => onSelectSection('practice')}
            className="hidden items-center gap-1.5 rounded-full border border-[#FF7518]/40 bg-[#FF6A00]/12 px-3 py-1.5 text-xs font-semibold text-[#FFB347] hover:bg-[#FF6A00]/20 cursor-pointer whitespace-nowrap shrink-0 xl:flex"
            title="Review previously learned concepts to keep them fresh"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>{dueCount} To Review</span>
          </button>
        )}

        <div className="flex items-center gap-1.5 font-mono-tech text-[11.5px]">
          <div
            className="flex items-center gap-1.5 rounded-full border border-[#FF7A18]/35 bg-[#15110E] px-2.5 py-1.5 text-[#FFB347]"
            title="Daily learning streak"
          >
            <Flame className="w-3.5 h-3.5 shrink-0 text-[#FF6A00] fill-current" />
            <span className="font-bold text-[#F6F1EB]">{snapshot.streakDays}</span>
            <span className="hidden sm:inline font-sans text-[11px] text-[#C7BDB4]">day streak</span>
          </div>
          <div
            className="flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#141210] px-2.5 py-1.5 text-[#F6F1EB]"
            title="Total XP earned"
          >
            <Zap className="w-3.5 h-3.5 shrink-0 text-[#FF9A3C] fill-current" />
            <span className="font-bold">{snapshot.xp.toLocaleString()}</span>
            <span className="font-sans text-[11px] text-[#C7BDB4]">XP</span>
          </div>
        </div>

        <button
          onClick={() => {
            setNameInput(snapshot.learner.fullName);
            setControlsOpen((v) => !v);
          }}
          className="flex h-8 items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#161311] px-3 text-xs font-semibold text-[#F6F1EB] hover:border-[#FF7A18]/60 cursor-pointer whitespace-nowrap shrink-0"
          title="Learner profile"
        >
          <UserCheck className="w-3.5 h-3.5 text-[#FF9A3C]" />
          <span className="hidden sm:inline">{snapshot.learner.fullName.split(' ')[0]}</span>
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#C7BDB4]" />
        </button>
      </div>

      {controlsOpen && (
        <div className="surface-pop absolute right-3 top-14 z-50 w-80 max-w-[calc(100vw-1.5rem)] space-y-4 rounded-2xl border border-[#FF7A18]/35 bg-[#151311] p-4 shadow-2xl sm:right-5">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
            <div>
              <div className="text-xs font-bold text-[#F6F1EB]">
                {isDemoMode ? 'Demo Preview (Unsaved)' : 'Learner Profile'}
              </div>
              <div className="text-[11px] text-[#C7BDB4]">{snapshot.learner.cohortLabel}</div>
            </div>
            <button
              onClick={() => setControlsOpen(false)}
              className="text-xs text-[#C7BDB4] hover:text-white cursor-pointer px-2 py-1"
            >
              Close
            </button>
          </div>

          {!isDemoMode ? (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (nameInput.trim()) {
                  await onUpdateDisplayName(nameInput.trim());
                  setControlsOpen(false);
                }
              }}
              className="space-y-2 text-xs"
            >
              <label htmlFor="learner-fullname-input" className="block text-[#C7BDB4] font-medium">
                Display Name (Profile &amp; Certificate)
              </label>
              <div className="flex gap-2">
                <input
                  id="learner-fullname-input"
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="flex-1 px-3 py-1.5 rounded-xl bg-[#0B0A09] border border-white/[0.12] focus:border-[#FF7A18] outline-none text-xs text-[#F6F1EB]"
                />
                <button
                  type="submit"
                  className="ember-button px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setControlsOpen(false);
                onGoSignup();
              }}
              className="ember-button w-full py-2 rounded-xl text-xs font-bold cursor-pointer"
            >
              Create Free Account to Save Progress
            </button>
          )}

          <div className="space-y-2 text-xs pt-2 border-t border-white/[0.08]">
            {snapshot.learner.email && (
              <div className="text-[11px] text-[#9A9189] truncate">
                Signed in as <span className="text-[#E7DFD7]">{snapshot.learner.email}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setControlsOpen(false);
                  onGoLanding();
                }}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#0B0A09] py-2 text-xs font-semibold text-[#C7BDB4] hover:text-white cursor-pointer"
              >
                <HomeIcon className="w-3.5 h-3.5 text-[#FF8A2B]" />
                <span>Landing Page</span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  setControlsOpen(false);
                  await onLogout();
                }}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#0B0A09] py-2 text-xs font-semibold text-[#C7BDB4] hover:text-white cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 text-[#FF8A2B]" />
                <span>{isDemoMode ? 'Exit Demo' : 'Log Out'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
