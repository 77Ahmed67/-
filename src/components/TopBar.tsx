import React from 'react';
import { ActiveNav, GamePhase } from '../types/game';

interface TopBarProps {
  activeNav: ActiveNav;
  gamePhase: GamePhase;
  onNavigate: (nav: ActiveNav) => void;
  onPrimaryAction: () => void;
  canStartGame: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeNav,
  gamePhase,
  onNavigate,
  onPrimaryAction,
  canStartGame,
}) => {
  const isRoundActive = gamePhase !== 'SETUP';

  const navItems: { id: ActiveNav; label: string }[] = [
    { id: 'PLAY', label: isRoundActive ? 'الجولة الحالية' : 'إعداد الجولة' },
    { id: 'CATEGORIES', label: 'الفئات والكلمات' },
    { id: 'SCOREBOARD', label: 'لوحة النقاط' },
    { id: 'RULES', label: 'طريقة اللعب' },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0B1220]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:gap-8 sm:px-6">
        {/* Zone 1: Brand Title */}
        <button
          type="button"
          onClick={() => onNavigate('PLAY')}
          className="font-display text-xl font-extrabold tracking-tight text-slate-50 whitespace-nowrap shrink-0 cursor-pointer hover:text-amber-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded px-1"
        >
          الجاسوس
        </button>

        {/* Zone 2: Single-line text navigation links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="flex items-center gap-4 sm:gap-6 overflow-x-auto no-scrollbar"
        >
          {navItems.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded px-1 ${
                  isActive
                    ? 'text-amber-400'
                    : 'text-slate-300 hover:text-slate-50'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-1 -bottom-0.5 h-0.5 bg-amber-400 rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="shrink-0">
          {isRoundActive ? (
            <button
              type="button"
              onClick={onPrimaryAction}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-100 bg-rose-600/90 hover:bg-rose-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
            >
              إنهاء الجولة
            </button>
          ) : (
            <button
              type="button"
              onClick={onPrimaryAction}
              disabled={!canStartGame}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              ابدأ اللعب
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
