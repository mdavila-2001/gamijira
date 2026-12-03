export type CoinTransactionType =
  | 'EARN_TASK'
  | 'EARN_QUEST'
  | 'EARN_BOSS'
  | 'EARN_FOCUS'
  | 'SPEND_SHOP'
  | 'CONTRACT_STAKE'
  | 'CONTRACT_PAYOUT'
  | 'ADMIN_ADJUST';

export interface WalletMovement {
  id: string;
  /** Positivo al ganar, negativo al gastar. */
  amount: number;
  type: CoinTransactionType;
  referenceId: string | null;
  balanceAfter: number;
  createdAt: string;
  /** Qué fue: nombre del artículo o título de la tarea; null en misiones, cofres y enfoques. */
  label: string | null;
}

export interface WalletSummary {
  coinBalance: number;
  transactions: WalletMovement[];
}
