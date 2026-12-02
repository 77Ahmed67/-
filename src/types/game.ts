export type GamePhase =
  | 'SETUP'
  | 'REVEAL'
  | 'DISCUSSION'
  | 'VOTING'
  | 'SPY_GUESS'
  | 'ROUND_SUMMARY';

export type ActiveNav = 'PLAY' | 'CATEGORIES' | 'SCOREBOARD' | 'RULES';

export interface Player {
  id: string;
  name: string;
  score: number;
  winsAsSpy: number;
  winsAsCitizen: number;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  words: string[];
  suggestedQuestions: string[];
  isCustom?: boolean;
}

export type SpyCountOption = 1 | 2 | 3 | 'RANDOM';

export type VotingMode = 'GROUP' | 'SECRET';

export interface GameSettings {
  spyCount: SpyCountOption;
  durationMinutes: number; // 0 means unlimited
  showCategoryToSpy: boolean;
  soundEnabled: boolean;
  votingMode: VotingMode;
  selectedCategoryIds: string[];
  randomCategory: boolean;
}

export interface ActiveRound {
  roundNumber: number;
  categoryId: string;
  categoryName: string;
  secretWord: string;
  possibleWords: string[];
  suggestedQuestions: string[];
  spyIds: string[];
  playerOrder: string[]; // player IDs in reveal order
  revealIndex: number;
  isCardFlipped: boolean;
  starterPlayerId: string;
  secondsRemaining: number;
  timerPaused: boolean;
  votes: Record<string, string>; // voterId -> targetId (for SECRET mode)
  votingPlayerIndex: number;
  accusedPlayerId: string | null;
  spyGuessWord: string | null;
  winner: 'CITIZENS' | 'SPY' | null;
  winReason: string | null;
}
