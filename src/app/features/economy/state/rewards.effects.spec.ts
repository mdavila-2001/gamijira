import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { CompletionResponse } from '../../../core/models/activity.model';
import { RewardsService } from '../../../core/services/rewards.service';
import { ActivitiesApiActions } from '../../activities/state/activities.actions';
import { EconomyApiActions } from './economy.actions';
import { RewardsApiActions, RewardsPageActions } from './rewards.actions';
import { RewardsEffects } from './rewards.effects';

describe('RewardsEffects', () => {
  const boss = { hp: 2, maxHp: 5 } as never;
  function setup(actions: Observable<Action>, service: Partial<Record<keyof RewardsService, unknown>>, bossProjectId: string | null = 'p1') {
    TestBed.configureTestingModule({
      providers: [
        RewardsEffects,
        provideMockActions(() => actions),
        provideMockStore({ initialState: { rewards: { bossProjectId } } }),
        { provide: RewardsService, useValue: service },
      ],
    });
    return TestBed.inject(RewardsEffects);
  }
  const collect = (stream: Observable<Action>): Action[] => {
    const out: Action[] = [];
    stream.subscribe((a) => out.push(a));
    return out;
  };

  it('carga el Boss del proyecto pedido', () => {
    const effects = setup(of(RewardsPageActions.loadBoss({ projectId: 'p1' })), { getBoss: vi.fn(() => of(boss)) });
    expect(collect(effects.loadBoss$)).toEqual([RewardsApiActions.loadBossSuccess({ projectId: 'p1', boss })]);
  });

  it('un fallo al cargar el Boss emite el fallo sin romper el flujo', () => {
    const effects = setup(of(RewardsPageActions.loadBoss({ projectId: 'p1' })), { getBoss: () => throwError(() => new Error('x')) });
    expect(collect(effects.loadBoss$)[0].type).toBe(RewardsApiActions.loadBossFailure.type);
  });

  it('carga las misiones', () => {
    const effects = setup(of(RewardsPageActions.loadQuests()), { getQuests: () => of([]) });
    expect(collect(effects.loadQuests$)).toEqual([RewardsApiActions.loadQuestsSuccess({ quests: [] })]);
  });

  it('al completar una tarea recarga misiones y el Boss del proyecto abierto', () => {
    const effects = setup(of(ActivitiesApiActions.completeActivitySuccess({ response: {} as CompletionResponse })), {});
    expect(collect(effects.refreshAfterProgress$)).toEqual([RewardsPageActions.loadQuests(), RewardsPageActions.loadBoss({ projectId: 'p1' })]);
  });

  it('crear una actividad también recarga el Boss: su vida total cambia', () => {
    const effects = setup(of(ActivitiesApiActions.createActivitySuccess({ activity: {} as never })), {});
    expect(collect(effects.refreshAfterProgress$)).toEqual([RewardsPageActions.loadQuests(), RewardsPageActions.loadBoss({ projectId: 'p1' })]);
  });

  it('sin proyecto abierto solo recarga las misiones', () => {
    const effects = setup(of(ActivitiesApiActions.completeActivitySuccess({ response: {} as CompletionResponse })), {}, null);
    expect(collect(effects.refreshAfterProgress$)).toEqual([RewardsPageActions.loadQuests()]);
  });

  it('cobrar el cofre y la misión llama al servicio y emite el resultado', () => {
    const result = { coinsEarned: 60, coinBalance: 90 };
    const bossEffects = setup(of(RewardsPageActions.claimBoss({ projectId: 'p1' })), { claimBoss: vi.fn(() => of(result)) });
    expect(collect(bossEffects.claimBoss$)).toEqual([RewardsApiActions.claimBossSuccess({ result })]);

    TestBed.resetTestingModule();
    const questEffects = setup(of(RewardsPageActions.claimQuest({ code: 'XP_100' })), { claimQuest: vi.fn(() => of(result)) });
    expect(collect(questEffects.claimQuest$)).toEqual([RewardsApiActions.claimQuestSuccess({ code: 'XP_100', result })]);
  });

  it('un cobro rechazado (409) muestra el mensaje del servidor', () => {
    const error = { error: { message: 'Esta misión aún no está cumplida o ya la reclamaste.' }, status: 409 };
    const effects = setup(of(RewardsPageActions.claimQuest({ code: 'XP_100' })), { claimQuest: () => throwError(() => error) });
    const [action] = collect(effects.claimQuest$) as ReturnType<typeof RewardsApiActions.claimFailure>[];
    expect(action.type).toBe(RewardsApiActions.claimFailure.type);
    expect(action.error).toContain('misión');
  });

  it('tras cobrar actualiza el saldo del slice economy', () => {
    const effects = setup(of(RewardsApiActions.claimBossSuccess({ result: { coinsEarned: 60, coinBalance: 90 } })), {});
    expect(collect(effects.syncBalance$)).toEqual([EconomyApiActions.balanceChanged({ coinBalance: 90 })]);
  });
});
