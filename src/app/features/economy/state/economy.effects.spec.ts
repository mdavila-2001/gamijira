import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { AuthResponse } from '../../../core/models/auth.model';
import { CompletionResponse } from '../../../core/models/activity.model';
import { User } from '../../../core/models/user.model';
import { WalletService } from '../../../core/services/wallet.service';
import { ActivitiesApiActions } from '../../activities/state/activities.actions';
import { AuthApiActions } from '../../auth/state/auth.actions';
import { EconomyApiActions } from './economy.actions';
import { EconomyEffects } from './economy.effects';

describe('EconomyEffects', () => {
  const me = { id: 'me' } as User;
  const response = { accessToken: 't', user: me } as AuthResponse;
  const completion = (beneficiaryUserId: string): CompletionResponse =>
    ({ beneficiaryUserId, coinBalance: 172, coinsEarned: 52 }) as CompletionResponse;

  function setup(actions: Observable<Action>, getWallet: () => Observable<unknown>, current: User | null = me) {
    TestBed.configureTestingModule({
      providers: [
        EconomyEffects,
        provideMockActions(() => actions),
        provideMockStore({ initialState: { auth: { user: current } } }),
        { provide: WalletService, useValue: { getWallet: vi.fn(getWallet) } },
      ],
    });
    return TestBed.inject(EconomyEffects);
  }
  const collect = (stream: Observable<Action>): Action[] => {
    const out: Action[] = [];
    stream.subscribe((a) => out.push(a));
    return out;
  };

  it('confirma el saldo con el servidor al iniciar sesión y al restaurar la sesión', () => {
    for (const trigger of [AuthApiActions.loginSuccess({ response }), AuthApiActions.sessionRestored({ response })]) {
      TestBed.resetTestingModule();
      const effects = setup(of(trigger), () => of({ coinBalance: 95, transactions: [] }));

      expect(collect(effects.loadWallet$)).toEqual([EconomyApiActions.loadWalletSuccess({ coinBalance: 95 })]);
    }
  });

  it('si el servidor falla emite un fallo con mensaje y no rompe el flujo', () => {
    const effects = setup(of(AuthApiActions.loginSuccess({ response })), () => throwError(() => new Error('x')));

    const out = collect(effects.loadWallet$);

    expect(out).toHaveLength(1);
    expect(out[0].type).toBe(EconomyApiActions.loadWalletFailure.type);
  });

  it('al completar una tarea propia actualiza el saldo con el de la respuesta', () => {
    const effects = setup(of(ActivitiesApiActions.completeActivitySuccess({ response: completion('me') })), () => of({}));

    expect(collect(effects.syncCoinsOnCompletion$)).toEqual([EconomyApiActions.balanceChanged({ coinBalance: 172 })]);
  });

  it('si el beneficiario es otra persona (un dueño que completa su tarea) no toca el saldo propio', () => {
    const effects = setup(of(ActivitiesApiActions.completeActivitySuccess({ response: completion('otra-persona') })), () => of({}));

    expect(collect(effects.syncCoinsOnCompletion$)).toEqual([]);
  });

  it('sin usuario en sesión no hace nada', () => {
    const effects = setup(of(ActivitiesApiActions.completeActivitySuccess({ response: completion('me') })), () => of({}), null);

    expect(collect(effects.syncCoinsOnCompletion$)).toEqual([]);
  });
});
