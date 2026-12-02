import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { CompanionSummary } from '../../../core/models/companion.model';
import { AuthActions } from '../../auth/state/auth.actions';
import { companionMessage } from '../companion.copy';
import { CompanionApiActions, CompanionPageActions } from './companion.actions';

export interface CompanionState {
  summary: CompanionSummary | null;
  error: string | null;
  /** Esperando la confirmación en línea de programar el descanso. */
  confirmingRest: boolean;
  scheduling: boolean;
}

export const initialCompanionState: CompanionState = { summary: null, error: null, confirmingRest: false, scheduling: false };

export const companionFeature = createFeature({
  name: 'companion',
  reducer: createReducer(
    initialCompanionState,
    on(CompanionApiActions.loadSuccess, (state, { summary }) => ({ ...state, summary, error: null })),
    on(CompanionPageActions.askRestDay, (state) => ({ ...state, confirmingRest: true, error: null })),
    on(CompanionPageActions.cancelRestDay, (state) => ({ ...state, confirmingRest: false })),
    on(CompanionPageActions.confirmRestDay, (state) => ({ ...state, scheduling: true })),
    on(CompanionApiActions.restDayScheduled, (state, { result }) => ({
      ...state,
      scheduling: false,
      confirmingRest: false,
      summary: state.summary
        ? {
            ...state.summary,
            dailyWrapUp: {
              ...state.summary.dailyWrapUp,
              restDayActiveTomorrow: true,
              restDayAvailableCount: result.restDayAvailableCount,
            },
          }
        : state.summary,
    })),
    on(CompanionApiActions.restDayFailure, (state, { error }) => ({ ...state, scheduling: false, confirmingRest: false, error })),
    on(CompanionPageActions.dismissError, (state) => ({ ...state, error: null })),
    on(CompanionApiActions.loadFailure, (state, { error }) => ({ ...state, error })),
    on(AuthActions.logout, () => initialCompanionState)
  ),
  extraSelectors: ({ selectSummary }) => ({
    selectMood: createSelector(selectSummary, (s) => s?.mood ?? 'CALM'),
    selectMessage: createSelector(selectSummary, (s) => companionMessage(s)),
    selectDailyWrapUp: createSelector(selectSummary, (s) => s?.dailyWrapUp ?? null),
    selectActiveFocusId: createSelector(selectSummary, (s) => s?.activeFocusId ?? null),
  }),
});

export const {
  selectSummary: selectCompanionSummary,
  selectMood: selectCompanionMood,
  selectMessage: selectCompanionMessage,
  selectActiveFocusId,
  selectDailyWrapUp,
  selectConfirmingRest,
  selectScheduling,
  selectError: selectCompanionError,
} = companionFeature;
