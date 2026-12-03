import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { ContractToday } from '../../../core/models/contract.model';
import { BossView, QuestView } from '../../../core/models/rewards.model';
import { AuthActions } from '../../auth/state/auth.actions';
import { RewardsApiActions, RewardsPageActions } from './rewards.actions';

export interface RewardsState {
  /** Boss del proyecto abierto (solo uno a la vez). */
  bossProjectId: string | null;
  boss: BossView | null;
  quests: QuestView[];
  /** Qué se está cobrando ahora: `boss` o el código de la misión. Bloquea el doble clic. */
  claiming: string | null;
  error: string | null;
  /** Pacto de enfoque de hoy y las apuestas disponibles; null hasta cargar. */
  contractToday: ContractToday | null;
  /** Apuesta que espera confirmación en línea. */
  confirmingStake: number | null;
}

export const initialRewardsState: RewardsState = {
  bossProjectId: null,
  boss: null,
  quests: [],
  claiming: null,
  error: null,
  contractToday: null,
  confirmingStake: null,
};

export const rewardsFeature = createFeature({
  name: 'rewards',
  reducer: createReducer(
    initialRewardsState,
    // Al cambiar de proyecto se descarta el Boss anterior para no mostrar la vida de otro proyecto.
    on(RewardsPageActions.loadBoss, (state, { projectId }) =>
      state.bossProjectId === projectId ? state : { ...state, bossProjectId: projectId, boss: null }
    ),
    on(RewardsApiActions.loadBossSuccess, (state, { projectId, boss }) =>
      state.bossProjectId === projectId ? { ...state, boss, error: null } : state
    ),
    on(RewardsApiActions.loadQuestsSuccess, (state, { quests }) => ({ ...state, quests, error: null })),
    on(RewardsPageActions.claimBoss, (state) => ({ ...state, claiming: 'boss', error: null })),
    on(RewardsPageActions.claimQuest, (state, { code }) => ({ ...state, claiming: code, error: null })),
    on(RewardsApiActions.claimBossSuccess, (state) => ({
      ...state,
      claiming: null,
      boss: state.boss ? { ...state.boss, claimed: true, claimable: false } : state.boss,
    })),
    on(RewardsApiActions.claimQuestSuccess, (state, { code }) => ({
      ...state,
      claiming: null,
      quests: state.quests.map((q) => (q.code === code ? { ...q, claimed: true, claimable: false } : q)),
    })),
    on(
      RewardsApiActions.loadBossFailure,
      RewardsApiActions.loadQuestsFailure,
      RewardsApiActions.claimFailure,
      (state, { error }) => ({ ...state, claiming: null, confirmingStake: null, error })
    ),
    on(RewardsApiActions.loadContractSuccess, (state, { today }) => ({ ...state, contractToday: today })),
    on(RewardsPageActions.askContract, (state, { stakeCoins }) => ({ ...state, confirmingStake: stakeCoins, error: null })),
    on(RewardsPageActions.cancelContract, (state) => ({ ...state, confirmingStake: null })),
    on(RewardsPageActions.confirmContract, (state) => ({ ...state, claiming: 'contract' })),
    on(RewardsApiActions.createContractSuccess, (state, { contract }) => ({
      ...state,
      claiming: null,
      confirmingStake: null,
      contractToday: state.contractToday ? { ...state.contractToday, contract } : state.contractToday,
    })),
    on(RewardsPageActions.claimContract, (state) => ({ ...state, claiming: 'contract' })),
    on(RewardsApiActions.claimContractSuccess, (state) => ({
      ...state,
      claiming: null,
      contractToday:
        state.contractToday?.contract
          ? { ...state.contractToday, contract: { ...state.contractToday.contract, status: 'WON' as const, claimable: false } }
          : state.contractToday,
    })),
    on(RewardsPageActions.dismissError, (state) => ({ ...state, error: null })),
    on(AuthActions.logout, () => initialRewardsState)
  ),
  extraSelectors: ({ selectBoss, selectQuests, selectContractToday }) => ({
    /** Porcentaje de vida restante (0–100), listo para `transform: scaleX`. */
    selectBossHpPercent: createSelector(selectBoss, (boss) =>
      boss && boss.maxHp > 0 ? Math.round((boss.hp / boss.maxHp) * 100) : 0
    ),
    /** Hay un pacto hoy y ya se cumplió: falta reclamarlo. */
    selectCanClaimContract: createSelector(selectContractToday, (t) => t?.contract?.claimable === true),
    selectClaimableQuestCount: createSelector(selectQuests, (quests) => quests.filter((q) => q.claimable).length),
  }),
});

export const {
  selectBoss,
  selectBossProjectId,
  selectQuests,
  selectClaiming,
  selectContractToday,
  selectError: selectRewardsError,
  selectBossHpPercent,
  selectClaimableQuestCount,
  selectCanClaimContract,
  selectConfirmingStake,
} = rewardsFeature;
