import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { CompanionSummary } from '../../../core/models/companion.model';
import { AuthActions } from '../../auth/state/auth.actions';
import { companionMessage } from '../companion.copy';
import { CompanionApiActions } from './companion.actions';

export interface CompanionState {
  summary: CompanionSummary | null;
  error: string | null;
}

export const initialCompanionState: CompanionState = { summary: null, error: null };

export const companionFeature = createFeature({
  name: 'companion',
  reducer: createReducer(
    initialCompanionState,
    on(CompanionApiActions.loadSuccess, (_, { summary }) => ({ summary, error: null })),
    on(CompanionApiActions.loadFailure, (state, { error }) => ({ ...state, error })),
    on(AuthActions.logout, () => initialCompanionState)
  ),
  extraSelectors: ({ selectSummary }) => ({
    selectMood: createSelector(selectSummary, (s) => s?.mood ?? 'CALM'),
    selectMessage: createSelector(selectSummary, (s) => companionMessage(s)),
    selectActiveFocusId: createSelector(selectSummary, (s) => s?.activeFocusId ?? null),
  }),
});

export const {
  selectSummary: selectCompanionSummary,
  selectMood: selectCompanionMood,
  selectMessage: selectCompanionMessage,
  selectActiveFocusId,
} = companionFeature;
