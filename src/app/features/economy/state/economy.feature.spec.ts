import { describe, expect, it } from 'vitest';
import { AuthResponse } from '../../../core/models/auth.model';
import { User } from '../../../core/models/user.model';
import { AuthActions, AuthApiActions } from '../../auth/state/auth.actions';
import { EconomyApiActions } from './economy.actions';
import { economyFeature, initialEconomyState, selectCoinBalance } from './economy.feature';

describe('economyFeature', () => {
  const reduce = economyFeature.reducer;
  const user = (coinBalance?: number): User => ({
    id: 'u1',
    email: 'a@t.l',
    username: 'a',
    firstName: 'A',
    middleName: null,
    paternalSurname: 'T',
    maternalSurname: null,
    systemRole: 'USER',
    totalXp: 0,
    currentLevel: 1,
    currentStreak: 0,
    ...(coinBalance === undefined ? {} : { coinBalance }),
  });
  const response = (u: User): AuthResponse => ({ accessToken: 't', user: u });

  it('arranca en 0', () => {
    expect(reduce(undefined, { type: '@@init' })).toEqual(initialEconomyState);
  });

  it('al iniciar sesión parte del saldo que trae el usuario', () => {
    expect(reduce(initialEconomyState, AuthApiActions.loginSuccess({ response: response(user(95)) })).coinBalance).toBe(95);
  });

  it('una sesión guardada antes de existir las monedas (sin el campo) cuenta como 0', () => {
    const state = reduce({ coinBalance: 40 }, AuthApiActions.sessionRestored({ response: response(user()) }));

    expect(state.coinBalance).toBe(0);
  });

  it('el servidor confirma el saldo y un cambio posterior lo reemplaza', () => {
    const loaded = reduce(initialEconomyState, EconomyApiActions.loadWalletSuccess({ coinBalance: 120 }));
    const changed = reduce(loaded, EconomyApiActions.balanceChanged({ coinBalance: 172 }));

    expect(loaded.coinBalance).toBe(120);
    expect(changed.coinBalance).toBe(172);
  });

  it('un fallo al cargar no pisa el saldo que ya se conocía', () => {
    const state = reduce({ coinBalance: 95 }, EconomyApiActions.loadWalletFailure({ error: 'x' }));

    expect(state.coinBalance).toBe(95);
  });

  it('al cerrar sesión el saldo vuelve a 0', () => {
    expect(reduce({ coinBalance: 95 }, AuthActions.logout())).toEqual(initialEconomyState);
  });

  it('selectCoinBalance lee el saldo', () => {
    expect(selectCoinBalance({ economy: { coinBalance: 33 } })).toBe(33);
  });
});
