import { AppData, UserProfile, Verse, LeaderboardPeriod } from '../types';
import { initializeLeaderboard } from './leaderboardService';

const STORAGE_KEY = 'lumina_app_data';
const APP_VERSION = '1.0.0';

const DEFAULT_VERSES: Verse[] = [
  {
    id: 'verse_1',
    reference: 'John 3:16',
    text: 'For God so loved the world that he gave his one and only Son, that whoever believes in him shall not perish but have eternal life.',
    difficulty: 'beginner',
    isActive: true
  },
  {
    id: 'verse_2',
    reference: 'Philippians 4:13',
    text: 'I can do all things through Christ who strengthens me.',
    difficulty: 'beginner',
    isActive: true
  },
  {
    id: 'verse_3',
    reference: 'Psalm 23:1',
    text: 'The Lord is my shepherd, I lack nothing.',
    difficulty: 'beginner',
    isActive: true
  },
  {
    id: 'verse_4',
    reference: 'Romans 8:28',
    text: 'And we know that in all things God works for the good of those who love him, who have been called according to his purpose.',
    difficulty: 'intermediate',
    isActive: true
  },
  {
    id: 'verse_5',
    reference: 'Jeremiah 29:11',
    text: 'For I know the plans I have for you, declares the Lord, plans to prosper you and not to harm you, plans to give you hope and a future.',
    difficulty: 'intermediate',
    isActive: true
  }
];

export const getAppData = (): AppData => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Basic validation to ensure structure exists
      if (parsed.appVersion) return parsed;
    }
  } catch (error) {
    console.error('Failed to load data:', error);
  }
  
  // Return default structure if no data found
  return {
    appVersion: APP_VERSION,
    user: null,
    verses: DEFAULT_VERSES,
    leaderboard: initializeLeaderboard()
  };
};

export const saveAppData = (data: AppData): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save data:', error);
    alert('Storage quota exceeded. Please export and backup your data.');
  }
};

export const createUser = (username: string): UserProfile => {
  return {
    username,
    totalPoints: 0,
    streak: 1,
    lastActiveDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    progress: {}
  };
};

export const updateStreak = (user: UserProfile): UserProfile => {
  const now = new Date();
  const today = now.toDateString();
  const lastActive = new Date(user.lastActiveDate).toDateString();
  
  if (today === lastActive) {
    // Same day, no change
    return user;
  }
  
  // Check if yesterday
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const wasYesterday = yesterday.toDateString() === lastActive;
  
  return {
    ...user,
    streak: wasYesterday ? user.streak + 1 : 1,
    lastActiveDate: now.toISOString()
  };
};

export const exportData = (data: AppData): void => {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `lumina_backup_${new Date().toISOString().split('T')[0]}.json`;
  link.click();
  
  URL.revokeObjectURL(url);
};

export const importData = (file: File, callback: (success: boolean, data?: AppData) => void): void => {
  const reader = new FileReader();
  
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target?.result as string);
      
      // Validate minimal structure
      if (data.appVersion && data.verses && Array.isArray(data.verses)) {
        saveAppData(data);
        callback(true, data);
      } else {
        callback(false);
      }
    } catch (error) {
      console.error('Invalid JSON:', error);
      callback(false);
    }
  };
  
  reader.readAsText(file);
};