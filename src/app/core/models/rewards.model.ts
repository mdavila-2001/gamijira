export interface BossView {
  weekStart: string;
  weekEnd: string;
  maxHp: number;
  hp: number;
  defeated: boolean;
  claimed: boolean;
  claimable: boolean;
  chestCoins: number;
}

export type QuestCode = 'FIRST_TASK' | 'THREE_TASKS' | 'XP_100';

export interface QuestView {
  code: QuestCode;
  title: string;
  current: number;
  target: number;
  coins: number;
  done: boolean;
  claimed: boolean;
  claimable: boolean;
}

export interface ClaimResult {
  coinsEarned: number;
  coinBalance: number;
}
