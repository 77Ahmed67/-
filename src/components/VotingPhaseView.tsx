import React, { useState } from 'react';
import { Check, UserCheck, Users, ArrowLeft, HelpCircle } from 'lucide-react';
import { ActiveRound, GameSettings, Player } from '../types/game';

interface VotingPhaseViewProps {
  round: ActiveRound;
  players: Player[];
  settings: GameSettings;
  onAccusePlayer: (suspectId: string) => void;
  onNoConsensusSpyWins: () => void;
  onCastSecretVote: (voterId: string, targetId: string) => void;
  onBackToDiscussion: () => void;
}

export const VotingPhaseView: React.FC<VotingPhaseViewProps> = ({
  round,
  players,
  settings,
  onAccusePlayer,
  onNoConsensusSpyWins,
  onCastSecretVote,
  onBackToDiscussion,
}) => {
  const [selectedSuspectId, setSelectedSuspectId] = useState<string | null>(null);
  const [secretSelectedId, setSecretSelectedId] = useState<string | null>(null);

  // SECRET BALLOT MODE
  if (settings.votingMode === 'SECRET') {
    const allVoted = round.votingPlayerIndex >= players.length;

    if (!allVoted) {
      const currentVoter = players[round.votingPlayerIndex];
      const candidates = players.filter((p) => p.id !== currentVoter.id);

      return (
        <div className="mx-auto max-w-2xl py-4 space-y-6">
          <div className="flex items-center justify-between text-xs sm:text-sm text-slate-400 tabular-nums">
            <span>
              تصويت سري · اللاعب {round.votingPlayerIndex + 1} من {players.length}
            </span>
            <button
              type="button"
              onClick={onBackToDiscussion}
              className="text-amber-400 hover:text-amber-300 cursor-pointer"
            >
              رجوع للمناقشة
            </button>
          </div>

          <section className="rounded-2xl border border-white/10 bg-[#131D31] p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-1.5">
              <p className="text-xs sm:text-sm font-medium text-amber-400">
                مرّر الجهاز إلى
              </p>
              <h2 className="font-display text-3xl font-extrabold text-slate-50">
                {currentVoter.name}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                اختر الشخص اللي تشك إنه الجاسوس بسرّية تامة:
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {candidates.map((candidate) => {
                const isSelected = secretSelectedId === candidate.id;
                return (
                  <button
                    key={candidate.id}
                    type="button"
                    onClick={() => setSecretSelectedId(candidate.id)}
                    className={`flex items-center justify-between gap-2 px-4 py-4 rounded-xl border text-right transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-amber-400/15 border-amber-400 text-amber-200'
                        : 'bg-[#0B1220] border-white/10 hover:border-white/25 text-slate-100'
                    }`}
                  >
                    <span className="font-semibold text-sm sm:text-base truncate">
                      {candidate.name}
                    </span>
                    {isSelected && <Check className="w-4 h-4 text-amber-400 shrink-0" />}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={!secretSelectedId}
              onClick={() => {
                if (!secretSelectedId) return;
                const chosen = secretSelectedId;
                setSecretSelectedId(null);
                onCastSecretVote(currentVoter.id, chosen);
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 text-base font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-400 rounded-xl transition-colors cursor-pointer"
            >
              <span>تأكيد صوتي وتمرير</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </section>
        </div>
      );
    }

    // Tally secret votes
    const counts: Record<string, number> = {};
    players.forEach((p) => {
      counts[p.id] = 0;
    });
    Object.values(round.votes).forEach((targetId) => {
      counts[targetId] = (counts[targetId] || 0) + 1;
    });

    const maxVotes = Math.max(...Object.values(counts));
    const topSuspectIds = Object.entries(counts)
      .filter(([, c]) => c === maxVotes && maxVotes > 0)
      .map(([id]) => id);

    const isTie = topSuspectIds.length > 1;
    const sortedPlayers = [...players].sort(
      (a, b) => (counts[b.id] || 0) - (counts[a.id] || 0)
    );

    return (
      <div className="mx-auto max-w-2xl py-4 space-y-6">
        <section className="rounded-2xl border border-white/10 bg-[#131D31] p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-1.5">
            <p className="text-xs font-medium text-amber-400">نتائج التصويت السري</p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-50">
              {isTie
                ? 'تعادل في الأصوات! احسموا الاتهام'
                : `أعلى اشتباه: ${
                    players.find((p) => p.id === topSuspectIds[0])?.name ?? ''
                  }`}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              {isTie
                ? 'اضغطوا على أحد المتعادلين لتأكيد اتهامه أو اختاروا عدم الاتفاق.'
                : 'اضغط على تأكيد الاتهام لكشف حقيقة المتهم.'}
            </p>
          </div>

          <div className="space-y-2.5">
            {sortedPlayers.map((player) => {
              const voteCount = counts[player.id] || 0;
              const isTop = topSuspectIds.includes(player.id);
              const isChosen =
                selectedSuspectId === player.id ||
                (!isTie && topSuspectIds[0] === player.id);

              return (
                <button
                  key={player.id}
                  type="button"
                  onClick={() => isTie && setSelectedSuspectId(player.id)}
                  className={`w-full flex items-center justify-between gap-4 px-4 py-3.5 rounded-xl border transition-colors ${
                    isChosen
                      ? 'bg-amber-400/15 border-amber-400'
                      : isTop
                        ? 'bg-[#19263F] border-white/25'
                        : 'bg-[#0B1220]/70 border-white/10'
                  } ${isTie ? 'cursor-pointer' : 'cursor-default'}`}
                >
                  <span className="font-semibold text-slate-100">{player.name}</span>
                  <span className="text-sm font-bold text-amber-300 tabular-nums">
                    {voteCount} أصوات
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={isTie && !selectedSuspectId}
              onClick={() => {
                const finalSuspect = isTie ? selectedSuspectId : topSuspectIds[0];
                if (finalSuspect) onAccusePlayer(finalSuspect);
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-4 text-base font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-400 rounded-xl transition-colors cursor-pointer"
            >
              <UserCheck className="w-5 h-5" />
              <span>كشف حقيقة المتهم</span>
            </button>

            {isTie && (
              <button
                type="button"
                onClick={onNoConsensusSpyWins}
                className="px-5 py-4 text-sm font-semibold text-rose-200 bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/35 rounded-xl transition-colors cursor-pointer"
              >
                لم نتفق (فوز الجاسوس)
              </button>
            )}
          </div>
        </section>
      </div>
    );
  }

  // GROUP CONSENSUS MODE
  const chosenPlayer = players.find((p) => p.id === selectedSuspectId);

  return (
    <div className="mx-auto max-w-2xl py-4 space-y-6">
      <div className="flex items-center justify-between text-xs sm:text-sm text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <Users className="w-4 h-4 text-amber-400" />
          <span>التصويت الجماعي</span>
        </span>
        <button
          type="button"
          onClick={onBackToDiscussion}
          className="text-amber-400 hover:text-amber-300 cursor-pointer"
        >
          رجوع للمناقشة
        </button>
      </div>

      <section className="rounded-2xl border border-white/10 bg-[#131D31] p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-1.5">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-50">
            من هو الجاسوس؟
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            شاوروا على المشتبه به، واختاروا اسمه من القائمة لتأكيد الاتهام.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {players.map((player) => {
            const isSelected = selectedSuspectId === player.id;
            return (
              <button
                key={player.id}
                type="button"
                onClick={() => setSelectedSuspectId(player.id)}
                className={`flex items-center justify-between gap-2 px-4 py-4 rounded-xl border text-right transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-amber-400/15 border-amber-400 text-amber-200'
                    : 'bg-[#0B1220] border-white/10 hover:border-white/25 text-slate-100'
                }`}
              >
                <span className="font-semibold text-sm sm:text-base truncate">
                  {player.name}
                </span>
                {isSelected && <Check className="w-4 h-4 text-amber-400 shrink-0" />}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <button
            type="button"
            disabled={!chosenPlayer}
            onClick={() => chosenPlayer && onAccusePlayer(chosenPlayer.id)}
            className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-4 text-base font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 disabled:bg-slate-700 disabled:text-slate-400 rounded-xl transition-colors cursor-pointer"
          >
            <UserCheck className="w-5 h-5" />
            <span>
              {chosenPlayer ? `تأكيد اتهام ${chosenPlayer.name}` : 'اختر المشتبه به أولاً'}
            </span>
          </button>

          <button
            type="button"
            onClick={onNoConsensusSpyWins}
            className="inline-flex items-center justify-center gap-2 px-5 py-4 text-sm font-semibold text-slate-200 bg-[#1B2840] hover:bg-[#233352] border border-white/10 rounded-xl transition-colors cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-rose-400" />
            <span>محدش اتفق</span>
          </button>
        </div>
      </section>
    </div>
  );
};
