import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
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
}

export const initialRewardsState: RewardsState = {
  bossProjectId: null,
  boss: null,
  quests: [],
  claiming: null,
  error: null,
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
      (state, { error }) => ({ ...state, claiming: null, error })
    ),
    on(RewardsPageActions.dismissError, (state) => ({ ...state, error: null })),
    on(AuthActions.logout, () => initialRewardsState)
  ),
  extraSelectors: ({ selectBoss, selectQuests }) => ({
    /** Porcentaje de vida restante (0–100), listo para `transform: scaleX`. */
    selectBossHpPercent: createSelector(selectBoss, (boss) =>
      boss && boss.maxHp > 0 ? Math.round((boss.hp / boss.maxHp) * 100) : 0
    ),
    selectClaimableQuestCount: createSelector(selectQuests, (quests) => quests.filter((q) => q.claimable).length),
  }),
});

export const {
  selectBoss,
  selectBossProjectId,
  selectQuests,
  selectClaiming,
  selectError: selectRewardsError,
  selectBossHpPercent,
  selectClaimableQuestCount,
} = rewardsFeature;
