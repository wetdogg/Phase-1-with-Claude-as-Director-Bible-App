export interface Verse {
  id: string;
  reference: string;
  text: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  scheduledFor?: string;
  isActive?: boolean;
}

export interface VerseProgress {
  verseId: string;
  bestScore: number;
  attempts: number;
  lastPracticed: string; // ISO Date string
  nextReview: string; // ISO Date string
  easeFactor: number;
  intervalDays: number;
}

export interface UserProfile {
  username: string;
  totalPoints: number;
  streak: number;
  lastActiveDate: string; // ISO Date string
  createdAt: string; // ISO Date string
  progress: Record<string, VerseProgress>;
}

export interface LeaderboardEntry {
  username: string;
  score: number;
  streak: number;
  isCurrentUser: boolean;
}

export interface LeaderboardPeriod {
  weekly: LeaderboardEntry[];
  allTime: LeaderboardEntry[];
  lastReset: string; // ISO Date string
}

export interface AppData {
  appVersion: string;
  user: UserProfile | null;
  verses: Verse[];
  leaderboard: LeaderboardPeriod;
}

export interface AdminStats {
  totalVerses: number;
  activeVerses: number;
  scheduledVerses: number;
  completionRate: number;
}

export type GameMode = 'practice' | 'competition';
export type MemorizationPhase = 'reading' | 'chunking' | 'firstLetter' | 'fillInBlank' | 'fullRecall';
export type ReviewUrgency = 'overdue' | 'due-today' | 'upcoming' | 'mastered';