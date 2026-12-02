export type CoinTransactionType =
  | 'EARN_TASK'
  | 'EARN_QUEST'
  | 'EARN_BOSS'
  | 'EARN_FOCUS'
  | 'SPEND_SHOP'
  | 'ADMIN_ADJUST';

export interface WalletMovement {
  id: string;
  /** Positivo al ganar, negativo al gastar. */
  amount: number;
  type: CoinTransactionType;
  referenceId: string | null;
  balanceAfter: number;
  createdAt: string;
}

export interface WalletSummary {
  coinBalance: number;
  transactions: WalletMovement[];
}
