import { LeaderboardEntry, LeaderboardPeriod } from '../types';

// Helper to get the previous Monday at midnight
export const getLastMonday = (date: Date): Date => {
  const result = new Date(date);
  const day = result.getDay();
  const diff = result.getDate() - day + (day === 0 ? -6 : 1);
  result.setDate(diff);
  result.setHours(0, 0, 0, 0);
  return result;
};

// Check if reset is needed based on stored last reset date
export const needsWeeklyReset = (lastResetISO: string): boolean => {
  const lastMonday = getLastMonday(new Date());
  const lastResetMonday = getLastMonday(new Date(lastResetISO));
  return lastMonday.getTime() > lastResetMonday.getTime();
};

export const generateMockCompetitors = (): LeaderboardEntry[] => {
  const names = [
    'Sarah_Grace', 'DavidK', 'BibleStudyPro', 'FaithWarrior',
    'ScriptureSeeker', 'GraceAbounds', 'TruthLover', 'HopeAnchor'
  ];
  
  // Seed based on current week number to keep it consistent for the week
  const weekNumber = Math.floor(Date.now() / (7 * 24 * 60 * 60 * 1000));
  const seed = weekNumber % names.length;
  
  return [
    { username: names[seed], score: 2500, streak: 15, isCurrentUser: false },
    { username: names[(seed + 3) % names.length], score: 2300, streak: 8, isCurrentUser: false },
    { username: names[(seed + 5) % names.length], score: 2100, streak: 12, isCurrentUser: false },
    { username: names[(seed + 7) % names.length], score: 1900, streak: 5, isCurrentUser: false }
  ];
};

export const initializeLeaderboard = (): LeaderboardPeriod => {
  return {
    weekly: generateMockCompetitors(),
    allTime: generateMockCompetitors(),
    lastReset: new Date().toISOString()
  };
};

export const resetWeeklyLeaderboard = (current: LeaderboardPeriod): LeaderboardPeriod => {
  return {
    weekly: generateMockCompetitors(), // Reset with "fresh" competitors
    allTime: current.allTime, // Preserve all time
    lastReset: new Date().toISOString()
  };
};

export const getTimeUntilReset = (): string => {
  const now = new Date();
  const nextMonday = getLastMonday(now);
  nextMonday.setDate(nextMonday.getDate() + 7);
  
  const diff = nextMonday.getTime() - now.getTime();
  const days = Math.floor(diff / (24 * 60 * 60 * 1000));
  const hours = Math.floor((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h`;
  return 'Soon';
};

export const updateLeaderboard = (
  leaderboard: LeaderboardPeriod, 
  userEntry: LeaderboardEntry
): LeaderboardPeriod => {
  // Helper to merge user into list
  const mergeList = (list: LeaderboardEntry[]) => {
    const filtered = list.filter(e => !e.isCurrentUser);
    const updated = [...filtered, userEntry];
    return updated.sort((a, b) => b.score - a.score).slice(0, 100);
  };

  return {
    ...leaderboard,
    weekly: mergeList(leaderboard.weekly),
    allTime: mergeList(leaderboard.allTime)
  };
};