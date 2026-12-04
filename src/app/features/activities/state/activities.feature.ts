import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import {
  ActivitiesApiActions,
  ActivitiesPageActions,
} from './activities.actions';
import { activityAdapter, initialActivitiesState } from './activities.state';

export const activitiesFeature = createFeature({
  name: 'activities',
  reducer: createReducer(
    initialActivitiesState,
    on(
      ActivitiesPageActions.enterProjectWorkspace,
      ActivitiesPageActions.enterDailyFocus,
      (state) => ({
        ...state,
        isLoading: true,
        error: null,
      })
    ),
    on(ActivitiesApiActions.loadActivitiesSuccess, (state, { activities }) =>
      activityAdapter.setAll(activities, {
        ...state,
        isLoading: false,
        error: null,
      })
    ),
    on(ActivitiesApiActions.loadActivitiesFailure, (state, { error }) => ({
      ...state,
      isLoading: false,
      error,
    })),
    on(ActivitiesPageActions.createActivity, (state) => ({
      ...state,
      isSubmitting: true,
      error: null,
    })),
    on(ActivitiesApiActions.createActivitySuccess, (state, { activity }) =>
      activityAdapter.addOne(activity, {
        ...state,
        isSubmitting: false,
        error: null,
      })
    ),
    on(ActivitiesApiActions.createActivityFailure, (state, { error }) => ({
      ...state,
      isSubmitting: false,
      error,
    })),
    on(ActivitiesPageActions.updateActivity, (state) => ({
      ...state,
      isSubmitting: true,
      error: null,
    })),
    on(ActivitiesApiActions.updateActivitySuccess, (state, { activity }) =>
      activityAdapter.updateOne(
        {
          id: activity.activityId,
          changes: {
            title: activity.title,
            description: activity.description ?? null,
            activityType: activity.activityType,
            recurrencePattern: activity.recurrencePattern ?? null,
            dueDate: activity.dueDate ?? null,
            xpReward: activity.xpReward,
            assignedTo: activity.assignedTo ?? null,
          },
        },
        {
          ...state,
          projectActivities: state.projectActivities.map((item) =>
            item.activityId === activity.activityId
              ? {
                  ...item,
                  title: activity.title,
                  description: activity.description ?? null,
                  activityType: activity.activityType,
                  recurrencePattern: activity.recurrencePattern ?? null,
                  dueDate: activity.dueDate ?? null,
                  xpReward: activity.xpReward,
                  assignedTo: activity.assignedTo ?? null,
                }
              : item
          ),
          isSubmitting: false,
          error: null,
        }
      )
    ),
    on(ActivitiesApiActions.updateActivityFailure, (state, { error }) => ({
      ...state,
      isSubmitting: false,
      error,
    })),
    on(ActivitiesPageActions.moveActivity, (state, { payload }) =>
      activityAdapter.updateOne(
        { id: payload.activityId, changes: { status: payload.status } },
        { ...state, error: null }
      )
    ),
    on(ActivitiesApiActions.moveActivityFailure, (state, { activityId, previousStatus, error }) =>
      activityAdapter.updateOne(
        { id: activityId, changes: { status: previousStatus } },
        { ...state, error }
      )
    ),
    on(ActivitiesPageActions.completeActivity, (state, { payload }) => ({
      ...state,
      completingIds: state.completingIds.includes(payload.activityId)
        ? state.completingIds
        : [...state.completingIds, payload.activityId],
    })),
    on(ActivitiesApiActions.completeActivitySuccess, (state, { response }) => {
      const updatedState = activityAdapter.updateOne(
        {
          id: response.activityId,
          changes: {
            status: response.status,
            xpEarned: response.xpEarned,
            completedAt: response.completedAt,
          },
        },
        {
          ...state,
          completingIds: state.completingIds.filter(
            (id) => id !== response.activityId
          ),
          levelUpInfo: response.levelUp
            ? { level: response.currentLevel, totalXp: response.newTotalXp }
            : state.levelUpInfo,
          rewardWithheld: response.rewardWithheld,
        }
      );
      return updatedState;
    }),
    on(
      ActivitiesApiActions.completeActivityFailure,
      (state, { activityId, error }) => ({
        ...state,
        completingIds: state.completingIds.filter((id) => id !== activityId),
        error,
      })
    ),
    on(ActivitiesPageActions.loadProjectActivities, (state) => ({
      ...state,
      isLoadingSchedule: true,
    })),
    on(ActivitiesApiActions.loadProjectActivitiesSuccess, (state, { activities }) => ({
      ...state,
      projectActivities: activities,
      isLoadingSchedule: false,
    })),
    on(ActivitiesApiActions.loadProjectActivitiesFailure, (state, { error }) => ({
      ...state,
      isLoadingSchedule: false,
      error,
    })),
    on(ActivitiesPageActions.dismissLevelUp, (state) => ({
      ...state,
      levelUpInfo: null,
    })),
    on(ActivitiesPageActions.dismissRewardNotice, (state) => ({
      ...state,
      rewardWithheld: false,
    })),
    on(ActivitiesPageActions.dismissError, (state) => ({
      ...state,
      error: null,
    }))
  ),
  extraSelectors: ({ selectActivitiesState, selectCompletingIds }) => {
    const { selectAll, selectEntities, selectIds, selectTotal } =
      activityAdapter.getSelectors(selectActivitiesState);

    const selectPendingActivities = createSelector(selectAll, (activities) =>
      activities.filter((a) => a.status === 'PENDING')
    );

    const selectCompletedActivities = createSelector(selectAll, (activities) =>
      activities.filter((a) => a.status === 'COMPLETED')
    );

    const selectIsCompleting = createSelector(
      selectCompletingIds,
      (ids: string[]) => (activityId: string) => ids.includes(activityId)
    );

    const selectCompletionStats = createSelector(selectAll, (activities) => {
      const total = activities.length;
      const completed = activities.filter((a) => a.status === 'COMPLETED').length;
      const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
      return { total, completed, percentage };
    });

    return {
      selectAll,
      selectEntities,
      selectIds,
      selectTotal,
      selectPendingActivities,
      selectCompletedActivities,
      selectIsCompleting,
      selectCompletionStats,
    };
  },
});

export const {
  name: activitiesFeatureKey,
  reducer: activitiesReducer,
  selectActivitiesState,
  selectSelectedActivityId,
  selectIsLoading,
  selectIsSubmitting,
  selectCompletingIds,
  selectError,
  selectLevelUpInfo,
  selectRewardWithheld,
  selectProjectActivities,
  selectIsLoadingSchedule,
  selectAll: selectAllActivities,
  selectEntities: selectActivityEntities,
  selectIds: selectActivityIds,
  selectTotal: selectActivitiesTotal,
  selectPendingActivities,
  selectCompletedActivities,
  selectIsCompleting,
  selectCompletionStats,
} = activitiesFeature;

