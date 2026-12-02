import React, { useState } from 'react';
import {
  Pause,
  Play,
  Plus,
  Volume2,
  VolumeX,
  MessageCircleQuestion,
  Vote,
  Crosshair,
  ChevronDown,
  ChevronUp,
  Shuffle,
} from 'lucide-react';
import { ActiveRound, GameSettings, Player } from '../types/game';

interface DiscussionPhaseViewProps {
  round: ActiveRound;
  players: Player[];
  settings: GameSettings;
  onTogglePause: () => void;
  onAddMinute: () => void;
  onToggleSound: () => void;
  onRerollStarter: () => void;
  onStartVoting: () => void;
  onSpyEarlyGuess: () => void;
}

export const DiscussionPhaseView: React.FC<DiscussionPhaseViewProps> = ({
  round,
  players,
  settings,
  onTogglePause,
  onAddMinute,
  onToggleSound,
  onRerollStarter,
  onStartVoting,
  onSpyEarlyGuess,
}) => {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [showWordsBoard, setShowWordsBoard] = useState(false);

  const starter = players.find((p) => p.id === round.starterPlayerId);
  const isUnlimited = settings.durationMinutes === 0;
  const isTimeUp = !isUnlimited && round.secondsRemaining <= 0;
  const isLowTime = !isUnlimited && round.secondsRemaining > 0 && round.secondsRemaining <= 30;

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const totalSeconds = settings.durationMinutes * 60;
  const progressPct =
    !isUnlimited && totalSeconds > 0
      ? Math.max(0, Math.min(100, (round.secondsRemaining / totalSeconds) * 100))
      : 100;

  const currentQuestion =
    round.suggestedQuestions[questionIndex % round.suggestedQuestions.length] ??
    'اسأل سؤالاً يوضح لو الشخص عارف التفاصيل ولا بيخمّن.';

  return (
    <div className="mx-auto max-w-4xl py-4 space-y-6">
      {/* Timer & Status Card */}
      <section className="rounded-2xl border border-white/10 bg-[#131D31] p-6 sm:p-8 text-center space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-slate-400">
          <div className="flex items-center gap-2 tabular-nums">
            <span>الجولة #{round.roundNumber}</span>
            <span aria-hidden="true">·</span>
            <span>{players.length} لاعبين</span>
            {settings.showCategoryToSpy && (
              <>
                <span aria-hidden="true">·</span>
                <span>الفئة: {round.categoryName}</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 bg-[#0B1220] hover:bg-[#1B2840] border border-white/10 rounded-lg transition-colors cursor-pointer"
          >
            {settings.soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                <span>الصوت مفعّل</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                <span>صامت</span>
              </>
            )}
          </button>
        </div>

        {/* Countdown Display */}
        <div className="py-2">
          <p
            className={`text-xs sm:text-sm font-semibold mb-2 ${
              isTimeUp
                ? 'text-rose-400'
                : isLowTime
                  ? 'text-amber-400'
                  : 'text-emerald-400'
            }`}
          >
            {isUnlimited
              ? 'وقت مفتوح · المناقشة جارية'
              : isTimeUp
                ? 'انتهى الوقت · حان وقت التصويت!'
                : round.timerPaused
                  ? 'العدّاد متوقف مؤقتاً'
                  : 'المناقشة والأسئلة جارية'}
          </p>

          <div
            className={`font-mono-tabular text-5xl sm:text-6xl font-bold tracking-tight ${
              isTimeUp
                ? 'text-rose-400'
                : isLowTime
                  ? 'text-amber-300'
                  : 'text-slate-50'
            }`}
          >
            {isUnlimited ? '∞' : formatTime(round.secondsRemaining)}
          </div>

          {!isUnlimited && (
            <div className="mx-auto mt-4 max-w-md h-2 rounded-full bg-[#0B1220] overflow-hidden border border-white/10">
              <div
                className={`h-full transition-transform duration-300 origin-right ${
                  isTimeUp
                    ? 'bg-rose-500'
                    : isLowTime
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          )}
        </div>

        {/* Timer Controls */}
        {!isUnlimited && (
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onTogglePause}
              disabled={isTimeUp}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-100 bg-[#1B2840] hover:bg-[#233352] disabled:opacity-40 border border-white/10 rounded-xl transition-colors cursor-pointer"
            >
              {round.timerPaused ? (
                <>
                  <Play className="w-4 h-4 text-emerald-400" />
                  <span>استئناف</span>
                </>
              ) : (
                <>
                  <Pause className="w-4 h-4 text-amber-400" />
                  <span>إيقاف مؤقت</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onAddMinute}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-100 bg-[#1B2840] hover:bg-[#233352] border border-white/10 rounded-xl transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>دقيقة إضافية</span>
            </button>
          </div>
        )}

        {/* Action CTAs */}
        <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
          <button
            type="button"
            onClick={onStartVoting}
            className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-base font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <Vote className="w-5 h-5" />
            <span>بدء التصويت على الجاسوس</span>
          </button>

          <button
            type="button"
            onClick={onSpyEarlyGuess}
            className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-rose-200 bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/35 rounded-xl transition-colors cursor-pointer"
          >
            <Crosshair className="w-4 h-4 text-rose-400" />
            <span>أنا الجاسوس وأعرف الكلمة!</span>
          </button>
        </div>
      </section>

      {/* Starter & Suggested Questions Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-white/10 bg-[#131D31] p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-amber-400">ترتيب الأسئلة</p>
              <h3 className="font-display text-xl font-bold text-slate-50 mt-1">
                يبدأ بالسؤال: {starter?.name ?? 'أول لاعب'}
              </h3>
            </div>
            <button
              type="button"
              onClick={onRerollStarter}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-200 bg-[#1B2840] hover:bg-[#233352] border border-white/10 rounded-lg transition-colors cursor-pointer shrink-0"
            >
              <Shuffle className="w-3.5 h-3.5 text-amber-400" />
              <span>تغيير</span>
            </button>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            يسأل شخصاً واحداً سؤالاً محدداً دون كشف الكلمة، ومن يجيب يسأل لاعباً آخر لم يُسأل بعد.
          </p>
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#131D31] p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 text-amber-400">
              <MessageCircleQuestion className="w-4 h-4 shrink-0" />
              <span className="text-xs font-medium">سؤال مقترح لكسر الجليد</span>
            </div>
            <button
              type="button"
              onClick={() => setQuestionIndex((prev) => prev + 1)}
              className="px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#1B2840] hover:bg-[#233352] border border-white/10 rounded-lg transition-colors cursor-pointer shrink-0"
            >
              سؤال آخر
            </button>
          </div>
          <p className="font-display text-lg font-bold text-slate-100 leading-snug">
            «{currentQuestion}»
          </p>
        </section>
      </div>

      {/* Possible Words Board (Helpful reference for Spy & Players when category is public) */}
      {settings.showCategoryToSpy && (
        <section className="rounded-2xl border border-white/10 bg-[#131D31] p-5 sm:p-6">
          <button
            type="button"
            onClick={() => setShowWordsBoard((prev) => !prev)}
            className="w-full flex items-center justify-between gap-4 text-right cursor-pointer"
          >
            <div>
              <h3 className="font-display text-base sm:text-lg font-bold text-slate-100">
                لوحة كلمات الفئة ({round.categoryName})
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                الكلمة السرية واحدة من هذه القائمة — مفيدة للتخمين والتمويه
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-[#1B2840] border border-white/10 rounded-lg shrink-0">
              <span>{showWordsBoard ? 'إخفاء' : 'عرض القائمة'}</span>
              {showWordsBoard ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </span>
          </button>

          {showWordsBoard && (
            <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {round.possibleWords.map((word) => (
                <div
                  key={word}
                  className="px-3 py-2 rounded-lg bg-[#0B1220] border border-white/10 text-xs sm:text-sm text-slate-200 text-center"
                >
                  {word}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
