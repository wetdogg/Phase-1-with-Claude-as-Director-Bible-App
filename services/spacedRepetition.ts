import { VerseProgress, ReviewUrgency } from '../types';

interface ReviewSchedule {
  nextReview: string;
  intervalDays: number;
  easeFactor: number;
}

// SuperMemo 2 Algorithm
export const calculateNextReview = (
  attempts: number,
  score: number,
  currentEaseFactor: number = 2.5,
  lastIntervalDays: number = 0
): ReviewSchedule => {
  // Convert score (0-1000) to quality (0-5)
  const quality = Math.min(5, Math.floor((score / 1000) * 5));
  
  // Update ease factor
  let newEase = currentEaseFactor + 
    (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  newEase = Math.max(1.3, newEase); // Minimum 1.3
  
  // Determine interval
  let intervalDays: number;
  
  if (attempts === 1) {
    intervalDays = 1 / 24; // 1 hour for first attempt
  } else if (attempts === 2) {
    intervalDays = 1; // 1 day
  } else if (attempts === 3) {
    intervalDays = 3; // 3 days
  } else {
    intervalDays = Math.ceil(lastIntervalDays * newEase);
  }
  
  // Reset if poor performance
  if (score < 600) {
    intervalDays = 1;
  }
  
  // Calculate next review date
  const nextReviewDate = new Date();
  nextReviewDate.setTime(
    nextReviewDate.getTime() + intervalDays * 24 * 60 * 60 * 1000
  );
  
  return {
    nextReview: nextReviewDate.toISOString(),
    intervalDays,
    easeFactor: newEase
  };
};

export const getReviewUrgency = (nextReview: string, bestScore: number): ReviewUrgency => {
  const now = new Date().getTime();
  const reviewTime = new Date(nextReview).getTime();
  const daysUntil = (reviewTime - now) / (24 * 60 * 60 * 1000);
  
  if (daysUntil < 0) return 'overdue';
  if (daysUntil < 1) return 'due-today';
  if (daysUntil > 30 && bestScore > 900) return 'mastered';
  return 'upcoming';
};

export const getReviewStatusText = (urgency: ReviewUrgency): string => {
  switch (urgency) {
    case 'overdue': return 'Overdue';
    case 'due-today': return 'Due Today';
    case 'upcoming': return 'Upcoming';
    case 'mastered': return 'Mastered';
  }
};

export const STATUS_COLORS = {
  overdue: 'bg-red-50 border-red-200 text-red-700',
  'due-today': 'bg-orange-50 border-orange-200 text-orange-700',
  upcoming: 'bg-blue-50 border-blue-200 text-blue-700',
  mastered: 'bg-green-50 border-green-200 text-green-700',
};