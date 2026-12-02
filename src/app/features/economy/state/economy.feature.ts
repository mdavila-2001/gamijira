import { createFeature, createReducer, on } from '@ngrx/store';
import { AuthActions, AuthApiActions } from '../../auth/state/auth.actions';
import { EconomyApiActions } from './economy.actions';

export interface EconomyState {
  /** Saldo de monedas del usuario en sesión. */
  coinBalance: number;
}

export const initialEconomyState: EconomyState = { coinBalance: 0 };

export const economyFeature = createFeature({
  name: 'economy',
  reducer: createReducer(
    initialEconomyState,
    // Al abrir la sesión se parte del saldo que ya trae el usuario (sin parpadeo); luego se confirma con el servidor.
    // Una sesión guardada antes de existir las monedas no trae el campo: cuenta como 0.
    on(AuthApiActions.loginSuccess, AuthApiActions.sessionRestored, (_, { response }) => ({
      coinBalance: response.user.coinBalance ?? 0,
    })),
    on(
      EconomyApiActions.loadWalletSuccess,
      EconomyApiActions.balanceChanged,
      (_, { coinBalance }) => ({ coinBalance })
    ),
    on(AuthActions.logout, () => initialEconomyState)
  ),
});

export const { selectCoinBalance } = economyFeature;
