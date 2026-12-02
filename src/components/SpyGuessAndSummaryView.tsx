import React, { useState } from 'react';
import {
  Crosshair,
  Trophy,
  UserX,
  ShieldCheck,
  RotateCcw,
  Settings,
  Flag,
} from 'lucide-react';
import { ActiveRound, GameSettings, Player } from '../types/game';
import { ResilientImage } from './ResilientImage';

interface SpyGuessViewProps {
  round: ActiveRound;
  players: Player[];
  settings: GameSettings;
  onSubmitSpyGuess: (guess: string) => void;
  onSpyGiveUp: () => void;
}

export const SpyGuessView: React.FC<SpyGuessViewProps> = ({
  round,
  players,
  settings,
  onSubmitSpyGuess,
  onSpyGiveUp,
}) => {
  const [typedGuess, setTypedGuess] = useState('');
  const [selectedWord, setSelectedWord] = useState<string | null>(null);

  const spyNames = round.spyIds
    .map((id) => players.find((p) => p.id === id)?.name)
    .filter(Boolean)
    .join(' و ');

  const accused = round.accusedPlayerId
    ? players.find((p) => p.id === round.accusedPlayerId)
    : null;

  return (
    <div className="mx-auto max-w-2xl py-4 space-y-6">
      <section className="rounded-2xl border border-rose-500/35 bg-gradient-to-b from-[#28131A] to-[#131D31] p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 text-sm font-bold text-rose-400">
            <Crosshair className="w-4 h-4" />
            <span>الفرصة الأخيرة للجاسوس</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-50">
            {accused
              ? `تم كشف الجاسوس: ${accused.name}!`
              : `الجاسوس (${spyNames}) يطلب تخمين الكلمة!`}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
            لو الجاسوس خمّن الكلمة السرية صح دلوقتي، يسرق الفوز في الجولة!
          </p>
        </div>

        {settings.showCategoryToSpy ? (
          <div className="space-y-4">
            <p className="text-xs sm:text-sm text-center text-amber-300 font-medium">
              الفئة: {round.categoryName} — اختر الكلمة الصحيحة:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {round.possibleWords.map((word) => {
                const isSelected = selectedWord === word;
                return (
                  <button
                    key={word}
                    type="button"
                    onClick={() => setSelectedWord(word)}
                    className={`px-3 py-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold'
                        : 'bg-[#0B1220]/80 border-white/10 hover:border-white/25 text-slate-100'
                    }`}
                  >
                    {word}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                disabled={!selectedWord}
                onClick={() => selectedWord && onSubmitSpyGuess(selectedWord)}
                className="flex-1 px-6 py-4 text-base font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-400 rounded-xl transition-colors cursor-pointer"
              >
                تأكيد التخمين
              </button>
              <button
                type="button"
                onClick={onSpyGiveUp}
                className="inline-flex items-center justify-center gap-2 px-5 py-4 text-sm font-semibold text-slate-200 bg-[#1B2840] hover:bg-[#233352] border border-white/10 rounded-xl transition-colors cursor-pointer"
              >
                <Flag className="w-4 h-4 text-slate-400" />
                <span>معرفش الكلمة</span>
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (typedGuess.trim()) onSubmitSpyGuess(typedGuess.trim());
            }}
            className="space-y-4"
          >
            <input
              type="text"
              value={typedGuess}
              onChange={(e) => setTypedGuess(e.target.value)}
              placeholder="اكتب الكلمة السرية اللي استنتجتها..."
              className="w-full bg-[#0B1220] border border-white/15 focus:border-amber-400 rounded-xl px-4 py-3.5 text-base text-slate-100 placeholder:text-slate-500 focus:outline-none text-center"
            />
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                disabled={!typedGuess.trim()}
                className="flex-1 px-6 py-4 text-base font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-400 rounded-xl transition-colors cursor-pointer"
              >
                تأكيد التخمين
              </button>
              <button
                type="button"
                onClick={onSpyGiveUp}
                className="inline-flex items-center justify-center gap-2 px-5 py-4 text-sm font-semibold text-slate-200 bg-[#1B2840] hover:bg-[#233352] border border-white/10 rounded-xl transition-colors cursor-pointer"
              >
                <Flag className="w-4 h-4 text-slate-400" />
                <span>معرفش الكلمة</span>
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
};

interface RoundSummaryViewProps {
  round: ActiveRound;
  players: Player[];
  onPlayNextRound: () => void;
  onReturnToSetup: () => void;
}

export const RoundSummaryView: React.FC<RoundSummaryViewProps> = ({
  round,
  players,
  onPlayNextRound,
  onReturnToSetup,
}) => {
  const citizensWon = round.winner === 'CITIZENS';
  const spyPlayers = players.filter((p) => round.spyIds.includes(p.id));
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  return (
    <div className="mx-auto max-w-3xl py-4 space-y-6">
      {/* Victory / Defeat Header Card */}
      <section
        className={`rounded-2xl border p-6 sm:p-8 text-center space-y-5 ${
          citizensWon
            ? 'border-emerald-500/40 bg-gradient-to-b from-[#102B26] to-[#131D31]'
            : 'border-rose-500/40 bg-gradient-to-b from-[#2B131A] to-[#131D31]'
        }`}
      >
        <div className="mx-auto w-28 h-28 rounded-2xl overflow-hidden border border-white/15 shadow-lg">
          <ResilientImage
            src={
              citizensWon
                ? '/src/assets/images/citizen_role_emblem_1796204502319.jpg'
                : '/src/assets/images/spy_role_emblem_1796204501509.jpg'
            }
            alt={citizensWon ? 'فوز المواطنين' : 'فوز الجاسوس'}
            className="w-full h-full object-cover"
            fallbackTitle={citizensWon ? 'فوز المواطنين' : 'فوز الجاسوس'}
            fallbackClassName="w-full h-full"
          />
        </div>

        <div className="space-y-2">
          <div
            className={`inline-flex items-center gap-2 text-sm font-bold ${
              citizensWon ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {citizensWon ? (
              <>
                <ShieldCheck className="w-5 h-5" />
                <span>انتصار المواطنين</span>
              </>
            ) : (
              <>
                <UserX className="w-5 h-5" />
                <span>انتصار الجاسوس</span>
              </>
            )}
          </div>

          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-50">
            {citizensWon ? 'تم إحباط خطة الجاسوس!' : 'الجاسوس خدع الجميع!'}
          </h2>
          <p className="text-sm sm:text-base text-slate-300">{round.winReason}</p>
        </div>

        {/* Key Facts Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-right pt-2">
          <div className="rounded-xl bg-[#0B1220]/70 border border-white/10 p-4">
            <p className="text-xs text-slate-400">
              {spyPlayers.length > 1 ? 'الجواسيس في الجولة' : 'الجاسوس في الجولة'}
            </p>
            <p className="font-display text-lg font-bold text-rose-300 mt-1">
              {spyPlayers.map((p) => p.name).join('، ')}
            </p>
          </div>

          <div className="rounded-xl bg-[#0B1220]/70 border border-white/10 p-4">
            <p className="text-xs text-slate-400">الكلمة السرية ({round.categoryName})</p>
            <p className="font-display text-lg font-bold text-amber-300 mt-1">
              {round.secretWord}
            </p>
          </div>

          <div className="rounded-xl bg-[#0B1220]/70 border border-white/10 p-4">
            <p className="text-xs text-slate-400">تخمين الجاسوس</p>
            <p className="font-display text-lg font-bold text-slate-100 mt-1">
              {round.spyGuessWord ?? 'لم يخمّن'}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={onPlayNextRound}
            className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-4 text-base font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            <span>جولة جديدة بنفس اللاعبين</span>
          </button>

          <button
            type="button"
            onClick={onReturnToSetup}
            className="inline-flex items-center justify-center gap-2 px-5 py-4 text-sm font-semibold text-slate-200 bg-[#1B2840] hover:bg-[#233352] border border-white/10 rounded-xl transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4" />
            <span>تعديل الإعدادات</span>
          </button>
        </div>
      </section>

      {/* Live Round Scoreboard */}
      <section className="rounded-2xl border border-white/10 bg-[#131D31] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h3 className="font-display text-lg font-bold text-slate-50">
              ترتيب النقاط بعد الجولة #{round.roundNumber}
            </h3>
          </div>
          <span className="text-xs text-slate-400">مواطن +١ · جاسوس +٢</span>
        </div>

        <div className="space-y-2">
          {sortedPlayers.map((player, idx) => {
            const wasSpy = round.spyIds.includes(player.id);
            return (
              <div
                key={player.id}
                className="flex items-center justify-between gap-4 px-4 py-3 rounded-xl bg-[#0B1220]/70 border border-white/10"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 text-center text-xs font-bold text-amber-400 tabular-nums">
                    {idx + 1}
                  </span>
                  <span className="font-semibold text-slate-100 truncate">
                    {player.name}
                  </span>
                  <span className="text-xs text-slate-400">
                    {wasSpy ? '· جاسوس' : '· مواطن'}
                  </span>
                </div>
                <span className="font-mono-tabular text-sm font-bold text-amber-300 tabular-nums shrink-0">
                  {player.score} نقطة
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
