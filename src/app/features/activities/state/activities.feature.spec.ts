import { describe, expect, it } from 'vitest';
import {
  ActivityItem,
  CompletionResponse,
} from '../../../core/models/activity.model';
import {
  ActivitiesApiActions,
  ActivitiesPageActions,
} from './activities.actions';
import {
  activitiesFeature,
  selectCompletedActivities,
  selectCompletionStats,
  selectIsCompleting,
  selectPendingActivities,
} from './activities.feature';
import { initialActivitiesState } from './activities.state';

describe('Activities Feature Reducer & Selectors', () => {
  const pendingAct1: ActivityItem = {
    activityId: 'act-1',
    projectId: 'proj-1',
    title: 'B Standup',
    activityType: 'RECURRING',
    xpReward: 50,
    executionDate: '2026-11-02',
    status: 'PENDING',
    xpEarned: 0,
  };

  const pendingAct2: ActivityItem = {
    activityId: 'act-2',
    projectId: 'proj-1',
    title: 'A Code Review',
    activityType: 'ONCE',
    xpReward: 100,
    executionDate: '2026-11-02',
    status: 'PENDING',
    xpEarned: 0,
  };

  const completedAct: ActivityItem = {
    activityId: 'act-3',
    projectId: 'proj-1',
    title: 'Z Deploy',
    activityType: 'ONCE',
    xpReward: 80,
    executionDate: '2026-11-02',
    status: 'COMPLETED',
    xpEarned: 80,
  };

  it('Given initial state, When enterProjectWorkspace is dispatched, Then isLoading is true', () => {
    const action = ActivitiesPageActions.enterProjectWorkspace({
      projectId: 'proj-1',
    });
    const state = activitiesFeature.reducer(initialActivitiesState, action);

    expect(state.isLoading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('Given activities list, When loadActivitiesSuccess is dispatched, Then entities are sorted with PENDING first, then by title', () => {
    const action = ActivitiesApiActions.loadActivitiesSuccess({
      activities: [completedAct, pendingAct1, pendingAct2],
    });
    const state = activitiesFeature.reducer(initialActivitiesState, action);

    expect(state.ids.length).toBe(3);
    expect(state.ids).toEqual(['act-2', 'act-1', 'act-3']);
    expect(state.isLoading).toBe(false);
  });

  it('Given state with a pending activity, When completeActivity is dispatched, Then activityId is added to completingIds', () => {
    const populatedState = activitiesFeature.reducer(
      initialActivitiesState,
      ActivitiesApiActions.loadActivitiesSuccess({ activities: [pendingAct1] })
    );

    const completingState = activitiesFeature.reducer(
      populatedState,
      ActivitiesPageActions.completeActivity({
        payload: { projectId: 'proj-1', activityId: 'act-1' },
      })
    );

    expect(completingState.completingIds).toContain('act-1');
  });

  it('Given completing activity, When completeActivitySuccess is dispatched, Then status is COMPLETED, xpEarned is updated, completingIds is cleared, and levelUp is set', () => {
    const populatedState = activitiesFeature.reducer(
      initialActivitiesState,
      ActivitiesApiActions.loadActivitiesSuccess({ activities: [pendingAct1] })
    );
    const completingState = activitiesFeature.reducer(
      populatedState,
      ActivitiesPageActions.completeActivity({
        payload: { projectId: 'proj-1', activityId: 'act-1' },
      })
    );

    const mockResponse: CompletionResponse = {
      logId: 'log-1',
      activityId: 'act-1',
      status: 'COMPLETED',
      xpEarned: 125,
      baseXp: 100,
      streakMultiplier: 1.25,
      currentStreak: 4,
      newTotalXp: 1600,
      currentLevel: 5,
      levelUp: true,
      completedAt: '2026-11-02T12:30:00Z',
      rewardWithheld: false,
      coinsEarned: 0,
      coinBalance: 0,
      beneficiaryUserId: 'user-1',
    };

    const finalState = activitiesFeature.reducer(
      completingState,
      ActivitiesApiActions.completeActivitySuccess({ response: mockResponse })
    );

    expect(finalState.completingIds).not.toContain('act-1');
    expect(finalState.entities['act-1']?.status).toBe('COMPLETED');
    expect(finalState.entities['act-1']?.xpEarned).toBe(125);
    expect(finalState.levelUpInfo).toEqual({ level: 5, totalXp: 1600 });
  });

  it('Given state with activities, Then selectors filter and calculate progress statistics accurately', () => {
    const state = activitiesFeature.reducer(
      initialActivitiesState,
      ActivitiesApiActions.loadActivitiesSuccess({
        activities: [pendingAct1, pendingAct2, completedAct],
      })
    );

    const rootState = { [activitiesFeature.name]: state };

    const pending = selectPendingActivities(rootState);
    expect(pending.length).toBe(2);

    const completed = selectCompletedActivities(rootState);
    expect(completed.length).toBe(1);

    const stats = selectCompletionStats(rootState);
    expect(stats.total).toBe(3);
    expect(stats.completed).toBe(1);
    expect(stats.percentage).toBe(33);

    const isCompletingFn = selectIsCompleting(rootState);
    expect(isCompletingFn('act-1')).toBe(false);
  });

  describe('moveActivity (optimistic)', () => {
    const loaded = activitiesFeature.reducer(
      initialActivitiesState,
      ActivitiesApiActions.loadActivitiesSuccess({ activities: [pendingAct1] })
    );

    it('changes the status immediately', () => {
      const state = activitiesFeature.reducer(
        loaded,
        ActivitiesPageActions.moveActivity({
          payload: {
            projectId: 'proj-1',
            activityId: 'act-1',
            status: 'IN_REVIEW',
            previousStatus: 'PENDING',
          },
        })
      );
      expect(state.entities['act-1']?.status).toBe('IN_REVIEW');
    });

    it('reverts the status and stores the error on failure', () => {
      const moved = activitiesFeature.reducer(
        loaded,
        ActivitiesPageActions.moveActivity({
          payload: {
            projectId: 'proj-1',
            activityId: 'act-1',
            status: 'IN_PROGRESS',
            previousStatus: 'PENDING',
          },
        })
      );
      const state = activitiesFeature.reducer(
        moved,
        ActivitiesApiActions.moveActivityFailure({
          activityId: 'act-1',
          previousStatus: 'PENDING',
          error: 'boom',
        })
      );
      expect(state.entities['act-1']?.status).toBe('PENDING');
      expect(state.error).toBe('boom');
    });
  });

  it('Given a withheld-reward completion, Then the notice is shown until dismissed', () => {
    const withheld: CompletionResponse = {
      logId: 'log-2',
      activityId: 'act-1',
      status: 'COMPLETED',
      xpEarned: 0,
      baseXp: 50,
      streakMultiplier: 1,
      currentStreak: 0,
      newTotalXp: 0,
      currentLevel: 1,
      levelUp: false,
      completedAt: '2026-12-02T12:00:00Z',
      rewardWithheld: true,
      coinsEarned: 0,
      coinBalance: 0,
      beneficiaryUserId: 'user-1',
    };
    const shown = activitiesFeature.reducer(
      initialActivitiesState,
      ActivitiesApiActions.completeActivitySuccess({ response: withheld })
    );

    expect(shown.rewardWithheld).toBe(true);
    expect(
      activitiesFeature.reducer(shown, ActivitiesPageActions.dismissRewardNotice()).rewardWithheld
    ).toBe(false);
  });

  describe('updateActivity', () => {
    const populatedState = activitiesFeature.reducer(
      activitiesFeature.reducer(
        initialActivitiesState,
        ActivitiesApiActions.loadActivitiesSuccess({ activities: [completedAct] })
      ),
      ActivitiesApiActions.loadProjectActivitiesSuccess({
        activities: [
          {
            activityId: 'act-3',
            title: 'Z Deploy',
            description: null,
            activityType: 'ONCE',
            recurrencePattern: null,
            dueDate: '2026-11-02',
            xpReward: 80,
            assignedTo: null,
            assignedUsername: null,
            createdAt: '2026-11-01T00:00:00Z',
          },
        ],
      })
    );

    it('sets isSubmitting to true when updateActivity is dispatched', () => {
      const state = activitiesFeature.reducer(
        populatedState,
        ActivitiesPageActions.updateActivity({
          projectId: 'proj-1',
          activityId: 'act-3',
          payload: {
            title: 'Z Deploy v2',
            activityType: 'ONCE',
            dueDate: '2026-11-05',
          },
        })
      );
      expect(state.isSubmitting).toBe(true);
      expect(state.error).toBeNull();
    });

    it('updates entity and projectActivities on updateActivitySuccess while keeping status and xpEarned', () => {
      const state = activitiesFeature.reducer(
        { ...populatedState, isSubmitting: true },
        ActivitiesApiActions.updateActivitySuccess({
          activity: {
            ...completedAct,
            title: 'Z Deploy v2',
            description: 'Actualizada',
            xpReward: 120,
            status: 'PENDING',
            xpEarned: 0,
          },
        })
      );

      expect(state.isSubmitting).toBe(false);
      expect(state.entities['act-3']?.title).toBe('Z Deploy v2');
      expect(state.entities['act-3']?.description).toBe('Actualizada');
      expect(state.entities['act-3']?.xpReward).toBe(120);
      expect(state.entities['act-3']?.status).toBe('COMPLETED');
      expect(state.entities['act-3']?.xpEarned).toBe(80);
      expect(state.projectActivities[0].title).toBe('Z Deploy v2');
      expect(state.projectActivities[0].xpReward).toBe(120);
    });

    it('stores error and resets isSubmitting on updateActivityFailure', () => {
      const state = activitiesFeature.reducer(
        { ...populatedState, isSubmitting: true },
        ActivitiesApiActions.updateActivityFailure({ error: 'Error al actualizar la actividad.' })
      );

      expect(state.isSubmitting).toBe(false);
      expect(state.error).toBe('Error al actualizar la actividad.');
    });
  });
});
