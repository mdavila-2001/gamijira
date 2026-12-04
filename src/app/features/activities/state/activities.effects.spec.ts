import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Observable, of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import {
  ActivityItem,
  CompletionResponse,
} from '../../../core/models/activity.model';
import { User } from '../../../core/models/user.model';
import { AuthApiActions } from '../../auth/state/auth.actions';
import { ActivitiesService } from '../services/activities.service';
import {
  ActivitiesApiActions,
  ActivitiesPageActions,
} from './activities.actions';
import { ActivitiesEffects } from './activities.effects';

describe('ActivitiesEffects', () => {
  let effects: ActivitiesEffects;
  let actions$: Observable<Action>;
  let activitiesServiceMock: {
    getTodayActivities: ReturnType<typeof vi.fn>;
    getMyDailyActivities: ReturnType<typeof vi.fn>;
    createActivity: ReturnType<typeof vi.fn>;
    completeActivity: ReturnType<typeof vi.fn>;
  };

  const mockActivity: ActivityItem = {
    activityId: 'act-1',
    projectId: 'proj-1',
    title: 'Standup',
    activityType: 'RECURRING',
    xpReward: 50,
    executionDate: '2026-11-02',
    status: 'PENDING',
    xpEarned: 0,
  };

  const mockCompletion: CompletionResponse = {
    logId: 'log-1',
    activityId: 'act-1',
    status: 'COMPLETED',
    xpEarned: 125,
    baseXp: 100,
    streakMultiplier: 1.25,
    currentStreak: 4,
    newTotalXp: 1500,
    currentLevel: 5,
    levelUp: true,
    completedAt: '2026-11-02T12:00:00Z',
    rewardWithheld: false,
    coinsEarned: 0,
    coinBalance: 0,
    beneficiaryUserId: 'user-1',
  };

  beforeEach(() => {
    activitiesServiceMock = {
      getTodayActivities: vi.fn(),
      getMyDailyActivities: vi.fn(),
      createActivity: vi.fn(),
      completeActivity: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        provideMockStore({ initialState: { auth: { user: { id: 'user-1' } as User } } }),
        ActivitiesEffects,
        provideMockActions(() => actions$),
        { provide: ActivitiesService, useValue: activitiesServiceMock },
      ],
    });

    effects = TestBed.inject(ActivitiesEffects);
  });

  it('Given enterProjectWorkspace, When getTodayActivities succeeds, Then loadWorkspaceActivities$ emits loadActivitiesSuccess', () => {
    activitiesServiceMock.getTodayActivities.mockReturnValue(of([mockActivity]));
    actions$ = of(
      ActivitiesPageActions.enterProjectWorkspace({ projectId: 'proj-1' })
    );

    const emittedActions: Action[] = [];
    effects.loadWorkspaceActivities$.subscribe((a) => emittedActions.push(a));

    expect(activitiesServiceMock.getTodayActivities).toHaveBeenCalledWith(
      'proj-1',
      undefined
    );
    expect(emittedActions).toEqual([
      ActivitiesApiActions.loadActivitiesSuccess({ activities: [mockActivity] }),
    ]);
  });

  it('Given enterDailyFocus, When getMyDailyActivities succeeds, Then loadDailyFocus$ emits loadActivitiesSuccess', () => {
    activitiesServiceMock.getMyDailyActivities.mockReturnValue(of([mockActivity]));
    actions$ = of(ActivitiesPageActions.enterDailyFocus({}));

    const emittedActions: Action[] = [];
    effects.loadDailyFocus$.subscribe((a) => emittedActions.push(a));

    expect(activitiesServiceMock.getMyDailyActivities).toHaveBeenCalled();
    expect(emittedActions).toEqual([
      ActivitiesApiActions.loadActivitiesSuccess({ activities: [mockActivity] }),
    ]);
  });

  it('Given createActivity, When service succeeds, Then createActivity$ emits createActivitySuccess', () => {
    activitiesServiceMock.createActivity.mockReturnValue(of(mockActivity));
    actions$ = of(
      ActivitiesPageActions.createActivity({
        payload: {
          projectId: 'proj-1',
          title: 'Standup',
          activityType: 'RECURRING',
          xpReward: 50,
        },
      })
    );

    const emittedActions: Action[] = [];
    effects.createActivity$.subscribe((a) => emittedActions.push(a));

    expect(emittedActions).toEqual([
      ActivitiesApiActions.createActivitySuccess({ activity: mockActivity }),
    ]);
  });

  it('Given completeActivity, When service succeeds, Then completeActivity$ emits completeActivitySuccess', () => {
    activitiesServiceMock.completeActivity.mockReturnValue(of(mockCompletion));
    actions$ = of(
      ActivitiesPageActions.completeActivity({
        payload: { projectId: 'proj-1', activityId: 'act-1' },
      })
    );

    const emittedActions: Action[] = [];
    effects.completeActivity$.subscribe((a) => emittedActions.push(a));

    expect(emittedActions).toEqual([
      ActivitiesApiActions.completeActivitySuccess({ response: mockCompletion }),
    ]);
  });

  it('Given completeActivitySuccess, Then syncGamificationOnCompletion$ dispatches AuthApiActions.updateUserStats', () => {
    actions$ = of(
      ActivitiesApiActions.completeActivitySuccess({ response: mockCompletion })
    );

    const emittedActions: Action[] = [];
    effects.syncGamificationOnCompletion$.subscribe((a) => emittedActions.push(a));

    expect(emittedActions).toEqual([
      AuthApiActions.updateUserStats({
        totalXp: 1500,
        currentStreak: 4,
        currentLevel: 5,
      }),
    ]);
  });

  it('Given a completion whose beneficiary is someone else (an owner completing their task), Then it does not change the session user stats', () => {
    actions$ = of(
      ActivitiesApiActions.completeActivitySuccess({
        response: { ...mockCompletion, beneficiaryUserId: 'otra-persona' },
      })
    );

    const emittedActions: Action[] = [];
    effects.syncGamificationOnCompletion$.subscribe((a) => emittedActions.push(a));

    expect(emittedActions).toEqual([]);
  });

  it('Given no session user, Then the stats are not synced', () => {
    TestBed.inject(MockStore).setState({ auth: { user: null } });
    actions$ = of(ActivitiesApiActions.completeActivitySuccess({ response: mockCompletion }));

    const emittedActions: Action[] = [];
    effects.syncGamificationOnCompletion$.subscribe((a) => emittedActions.push(a));

    expect(emittedActions).toEqual([]);
  });
});

