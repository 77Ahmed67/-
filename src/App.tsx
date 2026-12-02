import { useEffect, useRef, useState } from 'react';
import {
  ActiveNav,
  ActiveRound,
  Category,
  GamePhase,
  GameSettings,
  Player,
} from './types/game';
import { DEFAULT_CATEGORIES } from './data/categories';
import { soundEngine } from './utils/sound';
import { TopBar } from './components/TopBar';
import { SetupView } from './components/SetupView';
import { RevealPhaseView } from './components/RevealPhaseView';
import { DiscussionPhaseView } from './components/DiscussionPhaseView';
import { VotingPhaseView } from './components/VotingPhaseView';
import {
  RoundSummaryView,
  SpyGuessView,
} from './components/SpyGuessAndSummaryView';
import {
  CategoriesCatalogView,
  RulesView,
  ScoreboardView,
} from './components/SecondaryViews';
import { OfflineIndicator } from './components/OfflineIndicator';

const STORAGE_KEYS = {
  PLAYERS: 'elgasous_players_v2',
  SETTINGS: 'elgasous_settings_v2',
  CUSTOM_CATEGORIES: 'elgasous_custom_cats_v1',
  ROUNDS_PLAYED: 'elgasous_rounds_v1',
};

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalizeArabic(str: string): string {
  return str
    .trim()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ');
}

function createInitialPlayers(): Player[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PLAYERS);
    if (raw) {
      const parsed = JSON.parse(raw) as Player[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage read error
  }
  return [];
}

function createInitialCustomCategories(): Category[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_CATEGORIES);
    if (raw) {
      const parsed = JSON.parse(raw) as Category[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

function createInitialSettings(): GameSettings {
  const defaults: GameSettings = {
    spyCount: 1,
    durationMinutes: 5,
    showCategoryToSpy: true,
    soundEnabled: true,
    votingMode: 'GROUP',
    selectedCategoryIds: [],
    randomCategory: false,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<GameSettings>;
      return { ...defaults, ...parsed };
    }
  } catch {
    // ignore
  }
  return defaults;
}

export default function App() {
  const [players, setPlayers] = useState<Player[]>(createInitialPlayers);
  const [customCategories, setCustomCategories] = useState<Category[]>(
    createInitialCustomCategories
  );
  const [settings, setSettings] = useState<GameSettings>(createInitialSettings);
  const [roundsPlayed, setRoundsPlayed] = useState<number>(() => {
    try {
      const val = Number(localStorage.getItem(STORAGE_KEYS.ROUNDS_PLAYED));
      return Number.isFinite(val) ? val : 0;
    } catch {
      return 0;
    }
  });

  const [gamePhase, setGamePhase] = useState<GamePhase>('SETUP');
  const [activeNav, setActiveNav] = useState<ActiveNav>('PLAY');
  const [activeRound, setActiveRound] = useState<ActiveRound | null>(null);
  const lastWordsRef = useRef<string[]>([]);

  const allCategories = [...DEFAULT_CATEGORIES, ...customCategories];

  // Sync audio preference
  useEffect(() => {
    soundEngine.enabled = settings.soundEnabled;
  }, [settings.soundEnabled]);

  // Persist players, settings, custom categories, rounds
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PLAYERS, JSON.stringify(players));
    } catch {
      // ignore
    }
  }, [players]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.CUSTOM_CATEGORIES,
        JSON.stringify(customCategories)
      );
    } catch {
      // ignore
    }
  }, [customCategories]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ROUNDS_PLAYED, String(roundsPlayed));
    } catch {
      // ignore
    }
  }, [roundsPlayed]);

  // Ensure spyCount stays valid if players are removed
  useEffect(() => {
    if (settings.spyCount === 3 && players.length < 8) {
      setSettings((prev) => ({ ...prev, spyCount: 2 }));
    } else if (settings.spyCount === 2 && players.length < 5) {
      setSettings((prev) => ({ ...prev, spyCount: 1 }));
    } else if (settings.spyCount === 'RANDOM' && players.length < 4) {
      setSettings((prev) => ({ ...prev, spyCount: 1 }));
    }
  }, [players.length, settings.spyCount]);

  // Countdown timer loop during DISCUSSION
  useEffect(() => {
    if (
      gamePhase !== 'DISCUSSION' ||
      !activeRound ||
      settings.durationMinutes === 0 ||
      activeRound.timerPaused ||
      activeRound.secondsRemaining <= 0
    ) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setActiveRound((prev) => {
        if (!prev || prev.timerPaused || prev.secondsRemaining <= 0) return prev;
        const nextSec = prev.secondsRemaining - 1;
        if (nextSec > 0 && nextSec <= 10) {
          soundEngine.playTick();
        } else if (nextSec === 0) {
          soundEngine.playAlert();
        }
        return { ...prev, secondsRemaining: nextSec };
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [
    gamePhase,
    activeRound?.timerPaused,
    activeRound?.secondsRemaining,
    settings.durationMinutes,
  ]);

  const allValidCategories = allCategories.filter((c) => c.words.length > 0);
  const selectedValidCategories = allValidCategories.filter((c) =>
    settings.selectedCategoryIds.includes(c.id)
  );
  const activePoolCategories = settings.randomCategory
    ? allValidCategories
    : selectedValidCategories;
  const canStartGame = players.length >= 3 && activePoolCategories.length > 0;

  // Player management handlers
  const handleAddPlayer = (name: string) => {
    soundEngine.playTap();
    setPlayers((prev) => [
      ...prev,
      {
        id: `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name,
        score: 0,
        winsAsSpy: 0,
        winsAsCitizen: 0,
      },
    ]);
  };

  const handleRemovePlayer = (id: string) => {
    soundEngine.playTap();
    setPlayers((prev) => prev.filter((p) => p.id !== id));
  };

  const handleRenamePlayer = (id: string, name: string) => {
    setPlayers((prev) =>
      prev.map((p) => (p.id === id ? { ...p, name } : p))
    );
  };

  const handleShufflePlayers = () => {
    soundEngine.playTap();
    setPlayers((prev) => shuffleArray(prev));
  };

  const handleUpdateSettings = (partial: Partial<GameSettings>) => {
    soundEngine.playTap();
    setSettings((prev) => ({ ...prev, ...partial }));
  };

  const handleToggleCategory = (id: string) => {
    soundEngine.playTap();
    setSettings((prev) => {
      if (prev.randomCategory) {
        return {
          ...prev,
          randomCategory: false,
          selectedCategoryIds: [id],
        };
      }
      const exists = prev.selectedCategoryIds.includes(id);
      return {
        ...prev,
        selectedCategoryIds: exists
          ? prev.selectedCategoryIds.filter((c) => c !== id)
          : [...prev.selectedCategoryIds, id],
      };
    });
  };

  const handleToggleRandomCategory = () => {
    soundEngine.playTap();
    setSettings((prev) => ({
      ...prev,
      randomCategory: !prev.randomCategory,
    }));
  };

  // Custom category handlers
  const handleAddCustomCategory = (name: string, words: string[]) => {
    soundEngine.playTap();
    const id = `custom_${Date.now()}`;
    const newCat: Category = {
      id,
      name,
      description: 'فئة مخصصة من إعداد اللاعبين',
      words,
      suggestedQuestions: [
        'الشيء ده قريب من حياتنا اليومية؟',
        'بتشوفه أو تتعامل معاه كتير؟',
        'له علاقة بوقت أو مكان معين؟',
        'سهل توصفه بكلمة واحدة؟',
      ],
      isCustom: true,
    };
    setCustomCategories((prev) => [...prev, newCat]);
    setSettings((prev) => ({
      ...prev,
      selectedCategoryIds: [...prev.selectedCategoryIds, id],
    }));
  };

  const handleDeleteCustomCategory = (id: string) => {
    soundEngine.playTap();
    setCustomCategories((prev) => prev.filter((c) => c.id !== id));
    setSettings((prev) => ({
      ...prev,
      selectedCategoryIds: prev.selectedCategoryIds.filter((cId) => cId !== id),
    }));
  };

  const handleAddWordToCustomCategory = (categoryId: string, word: string) => {
    soundEngine.playTap();
    setCustomCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId && !cat.words.includes(word)
          ? { ...cat, words: [...cat.words, word] }
          : cat
      )
    );
  };

  const handleRemoveWordFromCustomCategory = (categoryId: string, word: string) => {
    soundEngine.playTap();
    setCustomCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId && cat.words.length > 1
          ? { ...cat, words: cat.words.filter((w) => w !== word) }
          : cat
      )
    );
  };

  // Start a fresh round
  const startNewRound = () => {
    if (!canStartGame) return;
    soundEngine.playTap();

    const sanitizedPlayers = players.map((p, i) => ({
      ...p,
      name: p.name.trim() || `لاعب ${i + 1}`,
    }));
    setPlayers(sanitizedPlayers);

    // Pick random category from active pool & avoid recently used words when possible
    const chosenCategory =
      activePoolCategories[
        Math.floor(Math.random() * activePoolCategories.length)
      ];
    const freshWords = chosenCategory.words.filter(
      (w) => !lastWordsRef.current.includes(w)
    );
    const wordPool = freshWords.length > 0 ? freshWords : chosenCategory.words;
    const secretWord = wordPool[Math.floor(Math.random() * wordPool.length)];
    lastWordsRef.current = [...lastWordsRef.current.slice(-15), secretWord];

    // Determine spy count
    let resolvedSpyCount = 1;
    if (settings.spyCount === 'RANDOM') {
      const maxSpies = sanitizedPlayers.length >= 6 ? 2 : 1;
      resolvedSpyCount = Math.random() < 0.35 && maxSpies === 2 ? 2 : 1;
    } else {
      resolvedSpyCount = Math.min(
        settings.spyCount,
        Math.max(1, Math.floor((sanitizedPlayers.length - 1) / 2))
      );
    }

    const shuffledIds = shuffleArray(sanitizedPlayers.map((p) => p.id));
    const spyIds = shuffledIds.slice(0, resolvedSpyCount);
    const starterPlayerId =
      sanitizedPlayers[Math.floor(Math.random() * sanitizedPlayers.length)].id;

    setActiveRound({
      roundNumber: roundsPlayed + 1,
      categoryId: chosenCategory.id,
      categoryName: chosenCategory.name,
      secretWord,
      possibleWords: shuffleArray(chosenCategory.words),
      suggestedQuestions: shuffleArray(chosenCategory.suggestedQuestions),
      spyIds,
      playerOrder: sanitizedPlayers.map((p) => p.id),
      revealIndex: 0,
      isCardFlipped: false,
      starterPlayerId,
      secondsRemaining: settings.durationMinutes * 60,
      timerPaused: false,
      votes: {},
      votingPlayerIndex: 0,
      accusedPlayerId: null,
      spyGuessWord: null,
      winner: null,
      winReason: null,
    });

    setGamePhase('REVEAL');
    setActiveNav('PLAY');
  };

  // Finish round & award points
  const finalizeRound = (
    winner: 'CITIZENS' | 'SPY',
    winReason: string,
    spyGuessWord: string | null = null
  ) => {
    if (!activeRound) return;
    soundEngine.playVictory(winner === 'CITIZENS');

    setPlayers((prev) =>
      prev.map((p) => {
        const isSpy = activeRound.spyIds.includes(p.id);
        if (winner === 'CITIZENS' && !isSpy) {
          return {
            ...p,
            score: p.score + 1,
            winsAsCitizen: p.winsAsCitizen + 1,
          };
        }
        if (winner === 'SPY' && isSpy) {
          return {
            ...p,
            score: p.score + 2,
            winsAsSpy: p.winsAsSpy + 1,
          };
        }
        return p;
      })
    );

    setRoundsPlayed((prev) => prev + 1);
    setActiveRound((prev) =>
      prev ? { ...prev, winner, winReason, spyGuessWord } : prev
    );
    setGamePhase('ROUND_SUMMARY');
  };

  const handleFlipCard = () => {
    if (!activeRound) return;
    const currentId = activeRound.playerOrder[activeRound.revealIndex];
    const isSpy = activeRound.spyIds.includes(currentId);
    soundEngine.playFlip(isSpy);
    setActiveRound((prev) => (prev ? { ...prev, isCardFlipped: true } : prev));
  };

  const handleNextRevealPlayer = () => {
    if (!activeRound) return;
    soundEngine.playTap();
    if (activeRound.revealIndex >= activeRound.playerOrder.length - 1) {
      setActiveRound((prev) =>
        prev ? { ...prev, isCardFlipped: false } : prev
      );
      setGamePhase('DISCUSSION');
    } else {
      setActiveRound((prev) =>
        prev
          ? {
              ...prev,
              revealIndex: prev.revealIndex + 1,
              isCardFlipped: false,
            }
          : prev
      );
    }
  };

  const handleAccusePlayer = (suspectId: string) => {
    if (!activeRound) return;
    const accused = players.find((p) => p.id === suspectId);
    const isActuallySpy = activeRound.spyIds.includes(suspectId);

    setActiveRound((prev) =>
      prev ? { ...prev, accusedPlayerId: suspectId } : prev
    );

    if (isActuallySpy) {
      soundEngine.playAlert();
      setGamePhase('SPY_GUESS');
    } else {
      finalizeRound(
        'SPY',
        `تم اتهام ${accused?.name ?? 'لاعب بريء'} بالخطأ، فنجا الجاسوس!`
      );
    }
  };

  const handleCastSecretVote = (voterId: string, targetId: string) => {
    soundEngine.playTap();
    setActiveRound((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        votes: { ...prev.votes, [voterId]: targetId },
        votingPlayerIndex: prev.votingPlayerIndex + 1,
      };
    });
  };

  const handleSubmitSpyGuess = (guess: string) => {
    if (!activeRound) return;
    const isMatch =
      normalizeArabic(guess) === normalizeArabic(activeRound.secretWord);

    if (isMatch) {
      finalizeRound(
        'SPY',
        `الجاسوس خمّن الكلمة السرية («${guess}») بشكل صحيح وخطف الفوز!`,
        guess
      );
    } else {
      finalizeRound(
        'CITIZENS',
        `تم كشف الجاسوس وأخطأ في تخمينه («${guess}»).`,
        guess
      );
    }
  };

  const handleEndRoundEarly = () => {
    soundEngine.playTap();
    setActiveRound(null);
    setGamePhase('SETUP');
    setActiveNav('PLAY');
  };

  const handleResetScores = () => {
    soundEngine.playTap();
    setPlayers((prev) =>
      prev.map((p) => ({ ...p, score: 0, winsAsSpy: 0, winsAsCitizen: 0 }))
    );
    setRoundsPlayed(0);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B1220] text-[#F1F5F9]">
      <TopBar
        activeNav={activeNav}
        gamePhase={gamePhase}
        onNavigate={(nav) => {
          soundEngine.playTap();
          setActiveNav(nav);
        }}
        onPrimaryAction={
          gamePhase === 'SETUP' ? startNewRound : handleEndRoundEarly
        }
        canStartGame={canStartGame}
      />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {activeNav === 'CATEGORIES' && (
          <CategoriesCatalogView
            categories={allCategories}
            selectedCategoryIds={settings.selectedCategoryIds}
            randomCategory={settings.randomCategory}
            onToggleCategory={handleToggleCategory}
            onAddCustomCategory={handleAddCustomCategory}
            onDeleteCustomCategory={handleDeleteCustomCategory}
            onAddWordToCustomCategory={handleAddWordToCustomCategory}
            onRemoveWordFromCustomCategory={handleRemoveWordFromCustomCategory}
            onBackToSetup={() => setActiveNav('PLAY')}
          />
        )}

        {activeNav === 'SCOREBOARD' && (
          <ScoreboardView
            players={players}
            roundsPlayed={roundsPlayed}
            onResetScores={handleResetScores}
            onBackToPlay={() => setActiveNav('PLAY')}
          />
        )}

        {activeNav === 'RULES' && (
          <RulesView onBackToPlay={() => setActiveNav('PLAY')} />
        )}

        {activeNav === 'PLAY' && (
          <>
            {gamePhase === 'SETUP' && (
              <SetupView
                players={players}
                categories={allCategories}
                settings={settings}
                onAddPlayer={handleAddPlayer}
                onRemovePlayer={handleRemovePlayer}
                onRenamePlayer={handleRenamePlayer}
                onShufflePlayers={handleShufflePlayers}
                onUpdateSettings={handleUpdateSettings}
                onToggleCategory={handleToggleCategory}
                onToggleRandomCategory={handleToggleRandomCategory}
                onStartRound={startNewRound}
                onOpenCategoriesTab={() => setActiveNav('CATEGORIES')}
              />
            )}

            {gamePhase === 'REVEAL' && activeRound && (
              <RevealPhaseView
                round={activeRound}
                players={players}
                settings={settings}
                onFlipCard={handleFlipCard}
                onNextPlayer={handleNextRevealPlayer}
              />
            )}

            {gamePhase === 'DISCUSSION' && activeRound && (
              <DiscussionPhaseView
                round={activeRound}
                players={players}
                settings={settings}
                onTogglePause={() => {
                  soundEngine.playTap();
                  setActiveRound((prev) =>
                    prev ? { ...prev, timerPaused: !prev.timerPaused } : prev
                  );
                }}
                onAddMinute={() => {
                  soundEngine.playTap();
                  setActiveRound((prev) =>
                    prev
                      ? { ...prev, secondsRemaining: prev.secondsRemaining + 60 }
                      : prev
                  );
                }}
                onToggleSound={() =>
                  handleUpdateSettings({ soundEnabled: !settings.soundEnabled })
                }
                onRerollStarter={() => {
                  soundEngine.playTap();
                  setActiveRound((prev) => {
                    if (!prev) return prev;
                    const others = players.filter(
                      (p) => p.id !== prev.starterPlayerId
                    );
                    const nextStarter =
                      others[Math.floor(Math.random() * others.length)] ??
                      players[0];
                    return { ...prev, starterPlayerId: nextStarter.id };
                  });
                }}
                onStartVoting={() => {
                  soundEngine.playTap();
                  setActiveRound((prev) =>
                    prev
                      ? { ...prev, votes: {}, votingPlayerIndex: 0 }
                      : prev
                  );
                  setGamePhase('VOTING');
                }}
                onSpyEarlyGuess={() => {
                  soundEngine.playAlert();
                  setActiveRound((prev) =>
                    prev ? { ...prev, accusedPlayerId: null } : prev
                  );
                  setGamePhase('SPY_GUESS');
                }}
              />
            )}

            {gamePhase === 'VOTING' && activeRound && (
              <VotingPhaseView
                round={activeRound}
                players={players}
                settings={settings}
                onAccusePlayer={handleAccusePlayer}
                onNoConsensusSpyWins={() =>
                  finalizeRound(
                    'SPY',
                    'لم تتفق المجموعة على مشتبه به، فنجا الجاسوس!'
                  )
                }
                onCastSecretVote={handleCastSecretVote}
                onBackToDiscussion={() => {
                  soundEngine.playTap();
                  setGamePhase('DISCUSSION');
                }}
              />
            )}

            {gamePhase === 'SPY_GUESS' && activeRound && (
              <SpyGuessView
                round={activeRound}
                players={players}
                settings={settings}
                onSubmitSpyGuess={handleSubmitSpyGuess}
                onSpyGiveUp={() =>
                  finalizeRound(
                    'CITIZENS',
                    'اعترف الجاسوس بعدم معرفته للكلمة السرية!'
                  )
                }
              />
            )}

            {gamePhase === 'ROUND_SUMMARY' && activeRound && (
              <RoundSummaryView
                round={activeRound}
                players={players}
                onPlayNextRound={startNewRound}
                onReturnToSetup={() => {
                  soundEngine.playTap();
                  setActiveRound(null);
                  setGamePhase('SETUP');
                }}
              />
            )}
          </>
        )}
      </main>
      <OfflineIndicator />
    </div>
  );
}
