import { useState } from 'react';
import {
  Flame,
  Home as HomeIcon,
  LogOut,
  RotateCcw,
  Settings,
  SlidersHorizontal,
  Trash2,
  UserCheck,
  Zap,
} from 'lucide-react';
import type { NavSection } from '../../types/curriculum.ts';
import type { CrucibleSnapshot } from '../../state/crucibleModel.ts';
import { CrucibleLogo } from '../common/ForgeArtwork.tsx';

interface TelemetryHeaderProps {
  snapshot: CrucibleSnapshot;
  activeSection: NavSection;
  timeDecayOffsetDays: number;
  onSelectSection: (s: NavSection) => void;
  onUpdateProfile: (patch: Record<string, unknown>) => Promise<void>;
  onResetProgress: () => Promise<void>;
  onGoLanding: () => void;
  onOpenSettings: () => void;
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
  timeDecayOffsetDays,
  onSelectSection,
  onUpdateProfile,
  onResetProgress,
  onGoLanding,
  onOpenSettings,
  onLogout,
}: TelemetryHeaderProps) {
  const [controlsOpen, setControlsOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [nameInput, setNameInput] = useState(snapshot.learner.fullName);

  const dueCount = snapshot.dueReviewIds.filter((id) => (snapshot.dueReviewIds.length > 0 ? id : false)).length;

  return (
    <header className="relative z-30 flex min-h-[60px] shrink-0 select-none items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0B0A09]/95 px-3 py-1.5 backdrop-blur-xl sm:px-5">
      {/* Left: Brand (mobile) + Page Context (desktop) */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={() => onSelectSection('home')}
          className="group flex min-w-0 items-center gap-2 cursor-pointer md:hidden"
          title="Return to Home"
        >
          <CrucibleLogo className="w-7 h-7 shrink-0" />
          <div className="text-left min-w-0">
            <div className="font-display text-[15px] font-bold leading-tight tracking-tight text-[#F6F1EB]">Crucible</div>
            <div className="text-[9.5px] leading-tight text-[#C7BDB4] max-w-[148px]">{snapshot.motto}</div>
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

      {/* Right: Shared Streak, XP, Practice Shortcut & Learner Profile Settings */}
      <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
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
          title="Learner profile & spaced-review preview"
        >
          <UserCheck className="w-3.5 h-3.5 text-[#FF9A3C]" />
          <span className="hidden sm:inline">{snapshot.learner.fullName.split(' ')[0]}</span>
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#C7BDB4]" />
        </button>
      </div>

      {/* Learner Preferences Popover (Zero paywalls/tiers/keys!) */}
      {controlsOpen && (
        <div className="surface-pop absolute right-3 top-14 z-50 w-80 max-w-[calc(100vw-1.5rem)] space-y-4 rounded-2xl border border-[#FF7A18]/35 bg-[#151311] p-4 shadow-2xl sm:right-5">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
            <div>
              <div className="text-xs font-bold text-[#F6F1EB]">Learner Profile</div>
              <div className="text-[11px] text-[#C7BDB4]">{snapshot.learner.cohortLabel}</div>
            </div>
            <button
              onClick={() => setControlsOpen(false)}
              className="text-xs text-[#C7BDB4] hover:text-white cursor-pointer px-2 py-1"
            >
              Close
            </button>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (nameInput.trim()) {
                await onUpdateProfile({ fullName: nameInput.trim() });
                setControlsOpen(false);
              }
            }}
            className="space-y-2 text-xs"
          >
            <label htmlFor="learner-fullname-input" className="block text-[#C7BDB4] font-medium">
              Full Name (used on Profile &amp; Certificate)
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

          <div className="space-y-2 text-xs pt-2 border-t border-white/[0.08]">
            <div className="flex justify-between text-[#C7BDB4]">
              <span>Simulate Spaced-Review Days</span>
              <span className="font-mono-tech font-bold text-[#FF9A3C]">+{timeDecayOffsetDays}d</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[0, 3, 7, 16].map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => onUpdateProfile({ timeDecayOffsetDays: days })}
                  className={`py-1.5 rounded-xl font-mono-tech text-[11px] border cursor-pointer transition-colors ${
                    timeDecayOffsetDays === days
                      ? 'border-[#FF7A18] bg-[#FF6A00]/18 text-[#FFB347] font-bold'
                      : 'border-white/[0.08] bg-[#0B0A09] text-[#C7BDB4] hover:text-white'
                  }`}
                >
                  +{days}d
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 text-xs pt-2 border-t border-white/[0.08]">
            {snapshot.learner.email && (
              <div className="text-[11px] text-[#9A9189] truncate">
                Signed in as <span className="text-[#E7DFD7]">{snapshot.learner.email}</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setControlsOpen(false);
                onOpenSettings();
              }}
              className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-[#FF7A18]/35 bg-[#FF6A00]/12 py-2 text-xs font-bold text-[#FFB347] hover:bg-[#FF6A00]/20 cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Account &amp; Connected Sign-Ins</span>
            </button>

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
                <span>Sign Out</span>
              </button>
            </div>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#0B0A09] py-1.5 text-[11px] text-[#A89E96] hover:text-[#FDE68A] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Reset Course Progress</span>
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 rounded-xl border border-white/[0.1] py-1.5 text-[11px] text-[#C7BDB4] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await onResetProgress();
                    setConfirmReset(false);
                    setControlsOpen(false);
                  }}
                  className="flex-1 rounded-xl border border-[#F59E0B]/50 bg-[#451A03] py-1.5 text-[11px] font-bold text-[#FDE68A] cursor-pointer"
                >
                  Confirm Reset
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
