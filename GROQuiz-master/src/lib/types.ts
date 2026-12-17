export type Difficulty = 1 | 2 | 3 | 4 | 5;
export type QuizMode = "balanced" | "hard";

export interface FlashcardQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  initialDifficulty: Difficulty;
  /** Fixed hint shown when the timer runs low (balanced mode). */
  hint?: string;
}

export interface PowerupInventory {
  "50-50": number;
  "time-extension": number;
  "explain": number;
}

export interface GameStats {
  points: number;
  streak: number;
  bestStreak: number;
  answered: number;
  correct: number;
  tier: Difficulty;
}

export type HintStage = 0 | 1 | 2 | 3;

export interface QuestionResult {
  questionId: string;
  correct: boolean;
  timeTaken: number;
  pointsEarned: number;
  hintsUsed: number;
}

export interface HistoryRecord {
  id: string;
  topic: string;
  date: number;
  stats: GameStats;
  results: QuestionResult[];
  questions: FlashcardQuestion[];
  points: number;
  sourceText?: string;
  review?: string;
  hints?: Record<string, string>;
  unfinished?: boolean;
  progress?: {
    currentIndex: number;
    retryIds: string[];
    retryRound: boolean;
    timeLimit: number;
    mode: QuizMode;
    isManual: boolean;
    elapsedByQuestion: Record<string, number>;
    currentText: string;
  };
}

export interface SavedGame {
  questions: FlashcardQuestion[];
  allQuestions: FlashcardQuestion[];
  retryIds: string[];
  retryRound: boolean;
  timeLimit: number;
  elapsedByQuestion?: Record<string, number>;
  currentIndex: number;
  stats: GameStats;
  inventory: PowerupInventory;
  results: QuestionResult[];
  currentText: string;
  currentTopics: string;
  screen: "quiz" | "results";
  mode: QuizMode;
  isManual?: boolean;
  review?: string;
  hints?: Record<string, string>;
  savedAt: number;
}