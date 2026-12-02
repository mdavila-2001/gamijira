export type CompanionMood = 'CALM' | 'HAPPY' | 'FOCUSED' | 'TIRED' | 'RESTING';

export interface CompanionSummary {
  mood: CompanionMood;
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
