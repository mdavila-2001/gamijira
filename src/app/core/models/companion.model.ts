export type CompanionMood = 'CALM' | 'HAPPY' | 'FOCUSED' | 'TIRED' | 'RESTING';

export interface DailyWrapUp {
  completedToday: number;
  xpEarnedToday: number;
  coinsEarnedToday: number;
  streakProtected: boolean;
  restDayAvailableCount: number;
  restDayActiveTomorrow: boolean;
}

export interface RestDayResult {
  restDayOn: string;
  restDayAvailableCount: number;
}

export interface CompanionSummary {
  mood: CompanionMood;
  restDayActive: boolean;
  dailyWrapUp: DailyWrapUp;
  completedToday: number;
  pendingToday: number;
  stagnantCount: number;
  activeFocusId: string | null;
}

export type FocusStatus = 'ACTIVE' | 'COMPLETED' | 'ABANDONED';

export interface FocusSession {
  id: string;
  plannedMinutes: number;
  status: FocusStatus;
  startedAt: string;
  endedAt: string | null;
  rewardCoins: number;
}

export interface FocusCompletion {
  session: FocusSession;
  coinsEarned: number;
  coinBalance: number;
}
