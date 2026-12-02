import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { FocusCompletion, FocusSession } from '../../../core/models/companion.model';
import { AuthActions } from '../../auth/state/auth.actions';
import { FOCUS_TOLERANCE_SECONDS, focusProgress, formatClock, remainingSeconds } from '../focus.utils';
import { FocusApiActions, FocusPageActions } from './focus.actions';

export interface FocusState {
  session: FocusSession | null;
  /** Reloj del slice (ms): lo actualiza un efecto cada segundo solo mientras la pantalla de enfoque está abierta. */
  now: number;
  completion: FocusCompletion | null;
  busy: boolean;
  confirmingAbandon: boolean;
  error: string | null;
}

export const initialFocusState: FocusState = {
  session: null,
  now: 0,
  completion: null,
  busy: false,
  confirmingAbandon: false,
  error: null,
};

export const focusFeature = createFeature({
  name: 'focus',
  reducer: createReducer(
    initialFocusState,
    on(FocusPageActions.start, (state) => ({ ...state, busy: true, error: null })),
    on(FocusApiActions.started, (state, { session }) => ({ ...state, busy: false, session, completion: null })),
    on(FocusPageActions.enter, (state) => ({ ...state, error: null, completion: null, confirmingAbandon: false })),
    on(FocusApiActions.loaded, (state, { session }) => ({ ...state, session })),
    on(FocusPageActions.tick, (state, { now }) => ({ ...state, now })),
    on(FocusPageActions.complete, (state) => ({ ...state, busy: true, error: null })),
    on(FocusApiActions.completed, (state, { completion }) => ({
      ...state,
      busy: false,
      session: completion.session,
      completion,
    })),
    on(FocusPageActions.askAbandon, (state) => ({ ...state, confirmingAbandon: true })),
    on(FocusPageActions.cancelAbandon, (state) => ({ ...state, confirmingAbandon: false })),
    on(FocusPageActions.confirmAbandon, (state) => ({ ...state, busy: true })),
    on(FocusApiActions.abandoned, (state, { session }) => ({ ...state, busy: false, confirmingAbandon: false, session })),
    on(FocusApiActions.failure, (state, { error }) => ({ ...state, busy: false, confirmingAbandon: false, error })),
    on(FocusPageActions.dismissError, (state) => ({ ...state, error: null })),
    on(AuthActions.logout, () => initialFocusState)
  ),
  extraSelectors: ({ selectSession, selectNow }) => {
    const selectRemaining = createSelector(selectSession, selectNow, (s, now) =>
      s ? remainingSeconds(s.startedAt, s.plannedMinutes, now) : 0
    );
    const selectClock = createSelector(selectRemaining, (r) => formatClock(r));
    const selectProgress = createSelector(selectSession, selectNow, (s, now) =>
      s ? focusProgress(s.startedAt, s.plannedMinutes, now) : 0
    );
    const selectCanComplete = createSelector(
      selectSession,
      selectRemaining,
      (s, remaining) => !!s && s.status === 'ACTIVE' && remaining <= FOCUS_TOLERANCE_SECONDS
    );
    return { selectRemaining, selectClock, selectProgress, selectCanComplete };
  },
});

export const {
  selectSession: selectFocusSession,
  selectCompletion: selectFocusCompletion,
  selectBusy: selectFocusBusy,
  selectConfirmingAbandon,
  selectError: selectFocusError,
  selectClock: selectFocusClock,
  selectProgress: selectFocusProgress,
  selectCanComplete: selectFocusCanComplete,
} = focusFeature;
