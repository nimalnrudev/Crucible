import { Award, Code2, Compass, House, RotateCcw } from 'lucide-react';
import type { NavSection } from '../../types/curriculum.ts';
import type { CrucibleSnapshot } from '../../state/crucibleModel.ts';
import { CrucibleLogo } from '../common/ForgeArtwork.tsx';

interface InstrumentRailProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  snapshot: CrucibleSnapshot;
  dueReviewCount: number;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  mobileLabel?: string;
  hotkey: string;
  icon: typeof House;
}> = [
  { id: 'home', label: 'Home', hotkey: 'H', icon: House },
  { id: 'lessons', label: 'Lessons', hotkey: '2', icon: Code2 },
  { id: 'roadmap', label: 'Roadmap', hotkey: '1', icon: Compass },
  { id: 'practice', label: 'Practice', hotkey: '3', icon: RotateCcw },
  { id: 'certificates', label: 'Certificates', mobileLabel: 'Certs', hotkey: '5', icon: Award },
];

export function InstrumentRail({
  activeSection,
  onSelectSection,
  snapshot,
  dueReviewCount,
}: InstrumentRailProps) {
  return (
    <aside className="instrument-rail relative order-2 z-20 flex h-[60px] sm:h-[64px] w-full shrink-0 items-center border-t border-white/[0.08] bg-[#0B0A09]/95 px-1.5 pb-[env(safe-area-inset-bottom)] select-none md:order-1 md:h-auto md:w-[236px] md:flex-col md:items-stretch md:justify-between md:border-t-0 md:border-r md:px-3.5 md:py-4">
      {/* Desktop Sidebar Top */}
      <div className="hidden md:flex md:flex-col md:gap-4">
        <div className="px-2 pt-0.5">
          <div className="flex items-center gap-2.5">
            <CrucibleLogo className="w-7 h-7 shrink-0" />
            <div>
              <div className="font-display text-[15px] font-bold tracking-tight text-[#F6F1EB]">
                Crucible
              </div>
              <div className="text-[11px] text-[#C7BDB4] leading-snug">
                {snapshot.motto}
              </div>
            </div>
          </div>
        </div>

        <nav aria-label="Main navigation" className="flex flex-col gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectSection(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`rail-link group relative flex h-11 w-full items-center gap-3 rounded-xl px-3.5 text-left transition-all cursor-pointer ${
                  active
                    ? 'rail-link-active'
                    : 'text-[#C7BDB4] hover:bg-white/[0.05] hover:text-white'
                }`}
                title={`${item.label} (Alt+${item.hotkey})`}
              >
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    active ? 'text-white' : 'text-[#9A9189] group-hover:text-[#FF9A3C]'
                  }`}
                />
                <span className={`text-[14px] ${active ? 'font-semibold text-white' : 'font-medium'}`}>
                  {item.label}
                </span>
                {item.id === 'practice' && dueReviewCount > 0 && !active && (
                  <span
                    className="ml-auto rounded-full bg-[#FF6A00]/20 border border-[#FF7A18]/50 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-[#FFB347]"
                    title={`${dueReviewCount} concept(s) due for spaced review`}
                  >
                    {dueReviewCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Desktop Sidebar Bottom Promise Card + Learner Identity */}
      <div className="hidden md:flex md:flex-col md:gap-3">
        <div className="rounded-2xl border border-[#FF7A18]/25 bg-gradient-to-br from-[#20140C] via-[#13100E] to-[#0C0B0A] p-3.5 space-y-2 shadow-[0_10px_28px_rgba(0,0,0,0.35)]">
          <div className="text-xs font-bold text-[#FFB347]">Python Basics · Free Course</div>
          <p className="text-[11.5px] text-[#E6DDD4] leading-relaxed">
            {snapshot.freePromise}
          </p>
          <button
            onClick={() => onSelectSection(dueReviewCount > 0 ? 'practice' : 'roadmap')}
            className="ember-button w-full rounded-xl py-2 text-xs font-bold cursor-pointer"
          >
            {dueReviewCount > 0 ? 'Review Learned Topics' : 'View Full Roadmap'}
          </button>
        </div>

        <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#12100E] px-3 py-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FF8A2B] to-[#C84300] text-xs font-bold text-white">
            {snapshot.learner.fullName
              .split(' ')
              .map((w) => w[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-bold text-[#F6F1EB]">{snapshot.learner.fullName}</div>
            <div className="truncate text-[11px] text-[#B8AEA5]">@{snapshot.learner.handle}</div>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Nav (Clean 5 Destinations) */}
      <nav aria-label="Main navigation" className="flex w-full items-center justify-around gap-0.5 md:hidden">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectSection(item.id)}
              aria-current={active ? 'page' : undefined}
              aria-label={item.label}
              className={`mobile-nav-item relative flex h-[50px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 rounded-xl text-[10px] font-medium cursor-pointer ${
                active ? 'text-[#FF8A2B] font-semibold' : 'text-[#C7BDB4]'
              }`}
              title={item.label}
            >
              <Icon className={`h-[18px] w-[18px] ${active ? 'drop-shadow-[0_0_8px_rgba(255,106,0,0.65)]' : ''}`} />
              <span className="truncate">{item.mobileLabel || item.label}</span>
              {item.id === 'practice' && dueReviewCount > 0 && (
                <span className="absolute right-[calc(50%-14px)] top-2 h-2 w-2 rounded-full bg-[#FF6A00]" />
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
