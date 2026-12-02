import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { Mastery } from '../../../core/models/profile.model';
import { WalletMovement } from '../../../core/models/wallet.model';
import { AuthActions } from '../../auth/state/auth.actions';
import { ledgerRow } from '../profile.utils';
import { ProfileApiActions, ProfilePageActions } from './profile.actions';

export interface ProfileState {
  masteries: Mastery[];
  transactions: WalletMovement[];
  loaded: boolean;
  loading: boolean;
  error: string | null;
}

export const initialProfileState: ProfileState = { masteries: [], transactions: [], loaded: false, loading: false, error: null };

export const profileFeature = createFeature({
  name: 'profile',
  reducer: createReducer(
    initialProfileState,
    on(ProfilePageActions.enter, (state) => ({ ...state, loading: true, error: null })),
    on(ProfileApiActions.loadSuccess, (_, { summary, transactions }) => ({
      masteries: summary.masteries,
      transactions,
      loaded: true,
      loading: false,
      error: null,
    })),
    on(ProfileApiActions.loadFailure, (state, { error }) => ({ ...state, loading: false, error })),
    on(AuthActions.logout, () => initialProfileState)
  ),
  extraSelectors: ({ selectTransactions }) => ({
    selectWalletLedger: createSelector(selectTransactions, (txs) => txs.map(ledgerRow)),
  }),
});

export const {
  selectMasteries,
  selectWalletLedger,
  selectLoaded: selectProfileLoaded,
  selectLoading: selectProfileLoading,
  selectError: selectProfileError,
} = profileFeature;
