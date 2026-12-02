import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { Observable, of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { ProfileSummary } from '../../../core/models/profile.model';
import { WalletMovement } from '../../../core/models/wallet.model';
import { ProfileService } from '../../../core/services/profile.service';
import { WalletService } from '../../../core/services/wallet.service';
import { AuthActions } from '../../auth/state/auth.actions';
import { ProfileApiActions, ProfilePageActions } from './profile.actions';
import { ProfileEffects } from './profile.effects';
import { initialProfileState, profileFeature, selectWalletLedger } from './profile.feature';

const summary: ProfileSummary = {
  recurringCompleted: 3, onceCompleted: 1, teamCompleted: 1,
  masteries: [{ key: 'CONSISTENCY', label: 'Constancia', count: 3, level: 1, progressPercent: 60, nextAt: 5 }],
};
const tx: WalletMovement = { id: 't', amount: 25, type: 'EARN_TASK', referenceId: 'r', balanceAfter: 25, createdAt: '2026-12-02T10:00:00.000Z', label: 'Tarea' };

describe('profileFeature', () => {
  const reduce = profileFeature.reducer;
  it('arranca vacío; al entrar marca carga; al cargar guarda maestrías y libro', () => {
    expect(reduce(undefined, { type: '@@init' })).toEqual(initialProfileState);
    expect(reduce(initialProfileState, ProfilePageActions.enter()).loading).toBe(true);
    const s = reduce(initialProfileState, ProfileApiActions.loadSuccess({ summary, transactions: [tx] }));
    expect(s).toMatchObject({ loaded: true, loading: false, error: null, masteries: [{ key: 'CONSISTENCY' }], transactions: [{ id: 't' }] });
  });
  it('un fallo guarda el mensaje y libera la carga; un reintento limpia el error', () => {
    let s = reduce(reduce(initialProfileState, ProfilePageActions.enter()), ProfileApiActions.loadFailure({ error: 'No se pudo cargar tu ficha.' }));
    expect(s).toMatchObject({ loading: false, loaded: false, error: 'No se pudo cargar tu ficha.' });
    s = reduce(s, ProfilePageActions.enter());
    expect(s).toMatchObject({ loading: true, error: null });
  });
  it('cerrar sesión limpia todo', () => {
    expect(reduce(reduce(initialProfileState, ProfileApiActions.loadSuccess({ summary, transactions: [tx] })), AuthActions.logout())).toEqual(initialProfileState);
  });
  it('selectWalletLedger entrega filas ya presentables', () => {
    const rows = selectWalletLedger({ profile: { ...initialProfileState, transactions: [tx] } });
    expect(rows).toEqual([{ id: 't', date: '2026-12-02 10:00', movement: 'Tarea completada · Tarea', kind: 'Ingreso', amount: 25, balanceAfter: 25 }]);
  });
});

describe('ProfileEffects', () => {
  function setup(actions: Observable<Action>, profile: () => Observable<unknown>, wallet: () => Observable<unknown>) {
    TestBed.configureTestingModule({
      providers: [
        ProfileEffects,
        provideMockActions(() => actions),
        { provide: ProfileService, useValue: { getSummary: vi.fn(profile) } },
        { provide: WalletService, useValue: { getWallet: vi.fn(wallet) } },
      ],
    });
    return TestBed.inject(ProfileEffects);
  }
  const collect = (s: Observable<Action>): Action[] => { const out: Action[] = []; s.subscribe((a) => out.push(a)); return out; };

  it('carga resumen y libro (20 movimientos) y los entrega juntos', () => {
    const effects = setup(of(ProfilePageActions.enter()), () => of(summary), () => of({ coinBalance: 25, transactions: [tx] }));
    expect(collect(effects.load$)).toEqual([ProfileApiActions.loadSuccess({ summary, transactions: [tx] })]);
    expect(TestBed.inject(WalletService).getWallet).toHaveBeenCalledWith(20);
  });
  it('si cualquiera de las dos falla emite un solo fallo con mensaje', () => {
    const out = collect(setup(of(ProfilePageActions.enter()), () => of(summary), () => throwError(() => new Error('x'))).load$);
    expect(out).toHaveLength(1);
    expect(out[0].type).toBe(ProfileApiActions.loadFailure.type);
  });
});
