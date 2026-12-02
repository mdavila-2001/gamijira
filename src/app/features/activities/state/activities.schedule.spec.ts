import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { firstValueFrom, Observable, of, throwError } from 'rxjs';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { describe, expect, it, vi } from 'vitest';
import { ProjectActivityItem } from '../../../core/models/activity.model';
import { ActivitiesService } from '../services/activities.service';
import { ActivitiesApiActions, ActivitiesPageActions } from './activities.actions';
import { ActivitiesEffects } from './activities.effects';
import { activitiesReducer } from './activities.feature';
import { initialActivitiesState } from './activities.state';

const item: ProjectActivityItem = {
  activityId: 'a1',
  title: 'Semanal',
  description: null,
  activityType: 'RECURRING',
  recurrencePattern: { freq: 'WEEKLY', days: [1, 3] },
  dueDate: null,
  xpReward: 50,
  assignedTo: null,
  assignedUsername: null,
  createdAt: '2026-11-01T00:00:00Z',
};

function setup(actions: Observable<Action>, service: Partial<ActivitiesService>) {
  TestBed.configureTestingModule({
    providers: [
      ActivitiesEffects,
      provideMockActions(() => actions),
      provideMockStore({ initialState: { auth: { user: null } } }),
      { provide: ActivitiesService, useValue: service },
    ],
  });
  return TestBed.inject(ActivitiesEffects);
}

describe('project schedule (todas las actividades)', () => {
  it('reducer marks loading and stores the schedule', () => {
    const loading = activitiesReducer(
      initialActivitiesState,
      ActivitiesPageActions.loadProjectActivities({ projectId: 'p1' })
    );
    expect(loading.isLoadingSchedule).toBe(true);

    const loaded = activitiesReducer(
      loading,
      ActivitiesApiActions.loadProjectActivitiesSuccess({ activities: [item] })
    );
    expect(loaded.projectActivities).toEqual([item]);
    expect(loaded.isLoadingSchedule).toBe(false);
  });

  it('reducer keeps the error on failure', () => {
    const state = activitiesReducer(
      initialActivitiesState,
      ActivitiesApiActions.loadProjectActivitiesFailure({ error: 'boom' })
    );
    expect(state.error).toBe('boom');
    expect(state.isLoadingSchedule).toBe(false);
  });

  it('effect loads the schedule from the service', async () => {
    const service = { getProjectActivities: vi.fn().mockReturnValue(of([item])) };
    const effects = setup(of(ActivitiesPageActions.loadProjectActivities({ projectId: 'p1' })), service);

    const result = await firstValueFrom(effects.loadProjectActivities$);

    expect(service.getProjectActivities).toHaveBeenCalledWith('p1');
    expect(result).toEqual(ActivitiesApiActions.loadProjectActivitiesSuccess({ activities: [item] }));
  });

  it('effect maps service errors to a failure action', async () => {
    const service = {
      getProjectActivities: vi.fn().mockReturnValue(throwError(() => ({ error: { message: 'no' } }))),
    };
    const effects = setup(of(ActivitiesPageActions.loadProjectActivities({ projectId: 'p1' })), service);

    const result = await firstValueFrom(effects.loadProjectActivities$);

    expect(result).toEqual(ActivitiesApiActions.loadProjectActivitiesFailure({ error: 'no' }));
  });

  it('reloads the schedule after creating an activity', async () => {
    const effects = setup(
      of(
        ActivitiesApiActions.createActivitySuccess({
          activity: { activityId: 'a1', projectId: 'p9' } as never,
        })
      ),
      {}
    );

    const result = await firstValueFrom(effects.refreshScheduleAfterCreate$);

    expect(result).toEqual(ActivitiesPageActions.loadProjectActivities({ projectId: 'p9' }));
  });
});
