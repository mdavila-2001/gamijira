export type ContractStatus = 'ACTIVE' | 'WON' | 'LOST';

export interface ContractView {
  id: string;
  stakeCoins: number;
  payoutCoins: number;
  targetCompletions: number;
  /** Tareas con recompensa completadas hoy después de sellar el pacto. */
  progress: number;
  status: ContractStatus;
  claimable: boolean;
}

export interface ContractStakeOption {
  stakeCoins: number;
  payoutCoins: number;
}

export interface ContractToday {
  contract: ContractView | null;
  stakes: ContractStakeOption[];
  targetCompletions: number;
}
