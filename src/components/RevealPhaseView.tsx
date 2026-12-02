import React from 'react';
import { Eye, EyeOff, ShieldCheck, UserX, ArrowLeft, Play } from 'lucide-react';
import { ActiveRound, GameSettings, Player } from '../types/game';
import { ResilientImage } from './ResilientImage';

interface RevealPhaseViewProps {
  round: ActiveRound;
  players: Player[];
  settings: GameSettings;
  onFlipCard: () => void;
  onNextPlayer: () => void;
}

export const RevealPhaseView: React.FC<RevealPhaseViewProps> = ({
  round,
  players,
  settings,
  onFlipCard,
  onNextPlayer,
}) => {
  const currentPlayerId = round.playerOrder[round.revealIndex];
  const currentPlayer = players.find((p) => p.id === currentPlayerId);
  const isLastPlayer = round.revealIndex === round.playerOrder.length - 1;
  const isSpy = round.spyIds.includes(currentPlayerId);

  const fellowSpies = round.spyIds
    .filter((id) => id !== currentPlayerId)
    .map((id) => players.find((p) => p.id === id)?.name)
    .filter(Boolean);

  if (!currentPlayer) return null;

  return (
    <div className="mx-auto max-w-xl py-4 sm:py-6 space-y-6">
      {/* Unboxed Progress Header */}
      <div className="flex items-center justify-between text-xs sm:text-sm text-slate-400 tabular-nums">
        <span>
          اللاعب {round.revealIndex + 1} من {round.playerOrder.length}
        </span>
        <span aria-hidden="true">·</span>
        <span>الجولة #{round.roundNumber}</span>
      </div>

      {/* Tactile Card Container — keyed by player so advancing resets flip cleanly */}
      <div key={currentPlayer.id} className="perspective-1200">
        <div
          className={`relative w-full transition-transform duration-500 preserve-3d ${
            round.isCardFlipped ? 'rotate-y-180' : ''
          }`}
          style={{ minHeight: '460px' }}
        >
          {/* Card Back (Sealed / Pass Screen) */}
          <div
            className={`absolute inset-0 backface-hidden rounded-2xl border border-white/15 bg-[#131D31] p-6 sm:p-8 flex flex-col items-center justify-between text-center ${
              round.isCardFlipped ? 'pointer-events-none' : ''
            }`}
          >
            <div className="space-y-1.5">
              <p className="text-xs sm:text-sm font-medium text-amber-400">
                مرّر الجهاز الآن إلى
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-50">
                {currentPlayer.name}
              </h2>
            </div>

            <div className="my-4 w-44 h-44 sm:w-52 sm:h-52 rounded-2xl overflow-hidden border border-amber-400/25 shadow-lg">
              <ResilientImage
                src="/src/assets/images/spy_card_back_1796204502351.jpg"
                alt="ظهر بطاقة سرية مختومة"
                className="w-full h-full object-cover"
                fallbackTitle="بطاقة سرية"
                fallbackClassName="w-full h-full"
              />
            </div>

            <div className="w-full space-y-3">
              <p className="text-xs sm:text-sm text-slate-300">
                تأكد إن محدش غيرك شايف الشاشة قبل ما تكشف دورك.
              </p>
              <button
                type="button"
                onClick={onFlipCard}
                className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 text-base font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <Eye className="w-5 h-5" />
                <span>اكشف بطاقتي</span>
              </button>
            </div>
          </div>

          {/* Card Front (Revealed Role) */}
          <div
            className={`absolute inset-0 backface-hidden rotate-y-180 rounded-2xl border p-6 sm:p-8 flex flex-col items-center justify-between text-center ${
              isSpy
                ? 'border-rose-500/40 bg-gradient-to-b from-[#2A1218] to-[#131D31]'
                : 'border-emerald-500/35 bg-gradient-to-b from-[#112A27] to-[#131D31]'
            } ${!round.isCardFlipped ? 'pointer-events-none' : ''}`}
          >
            {round.isCardFlipped ? (
              <>
                <div className="space-y-1">
                  <div
                    className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                      isSpy ? 'text-rose-400' : 'text-emerald-400'
                    }`}
                  >
                    {isSpy ? (
                      <>
                        <UserX className="w-4 h-4" />
                        <span>أنت الجاسوس</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>أنت من المواطنين</span>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">
                    بطاقة اللاعب: {currentPlayer.name}
                  </p>
                </div>

                {/* Role Artwork */}
                <div
                  className={`my-3 w-36 h-36 sm:w-40 sm:h-40 rounded-2xl overflow-hidden border ${
                    isSpy ? 'border-rose-500/40' : 'border-emerald-400/35'
                  }`}
                >
                  <ResilientImage
                    src={
                      isSpy
                        ? '/src/assets/images/spy_role_emblem_1796204501509.jpg'
                        : '/src/assets/images/citizen_role_emblem_1796204502319.jpg'
                    }
                    alt={isSpy ? 'شعار الجاسوس' : 'شعار المواطن العارف للسر'}
                    className="w-full h-full object-cover"
                    fallbackTitle={isSpy ? 'الجاسوس' : 'مواطن'}
                    fallbackClassName="w-full h-full"
                  />
                </div>

                {/* Secret Details */}
                <div className="w-full space-y-2.5">
                  {isSpy ? (
                    <div className="rounded-xl bg-black/30 border border-rose-500/25 px-4 py-3.5 space-y-1.5">
                      <p className="font-display text-xl sm:text-2xl font-extrabold text-rose-300">
                        مهمتك: اعرف الكلمة السرية
                      </p>
                      {settings.showCategoryToSpy ? (
                        <p className="text-sm text-slate-200">
                          تلميح الفئة:{' '}
                          <span className="font-bold text-amber-300">
                            {round.categoryName}
                          </span>
                        </p>
                      ) : (
                        <p className="text-sm text-slate-300">
                          الفئة مخفية — ركّز في كلامهم عشان تستنتج الموضوع!
                        </p>
                      )}
                      {fellowSpies.length > 0 && (
                        <p className="text-xs text-rose-200/90 pt-1">
                          زميلك الجاسوس: {fellowSpies.join('، ')}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-xl bg-black/30 border border-emerald-500/25 px-4 py-3.5 space-y-1">
                      <p className="text-xs text-slate-400">
                        الفئة: {round.categoryName}
                      </p>
                      <p className="font-display text-2xl sm:text-3xl font-extrabold text-slate-50">
                        {round.secretWord}
                      </p>
                      <p className="text-xs text-slate-300 pt-0.5">
                        اسأل أسئلة ذكية من غير ما تفضح الكلمة للجاسوس.
                      </p>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={onNextPlayer}
                    className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 text-base font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                  >
                    {isLastPlayer ? (
                      <>
                        <Play className="w-5 h-5 fill-current" />
                        <span>إخفاء وبدء المناقشة</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-5 h-5" />
                        <span>إخفاء وتمرير للي بعده</span>
                        <ArrowLeft className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </>
            ) : (
              <div className="m-auto text-slate-500 text-sm">جاري التحضير...</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
