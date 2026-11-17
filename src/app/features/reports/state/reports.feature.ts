import { createFeature, createReducer, on } from '@ngrx/store';
import { ReportsApiActions, ReportsPageActions } from './reports.actions';
import {
  calculateDateRange,
  initialReportsState,
} from './reports.state';

export const reportsFeature = createFeature({
  name: 'reports',
  reducer: createReducer(
    initialReportsState,
    on(ReportsPageActions.enter, ReportsPageActions.refreshData, (state) => ({
      ...state,
      isLoading: true,
      error: null,
    })),
    on(ReportsPageActions.changeDatePreset, (state, { preset }) => ({
      ...state,
      dateRange: calculateDateRange(preset),
      isLoading: true,
      error: null,
    })),
    on(
      ReportsApiActions.loadReportsSuccess,
      (state, { summary, trends, members, activities }) => ({
        ...state,
        summary,
        trends,
        members,
        activities,
        isLoading: false,
        error: null,
      })
    ),
    on(ReportsApiActions.loadTrendsSuccess, (state, { trends }) => ({
      ...state,
      trends,
      isLoading: false,
      error: null,
    })),
    on(
      ReportsApiActions.loadReportsFailure,
      ReportsApiActions.loadTrendsFailure,
      (state, { error }) => ({
        ...state,
        error,
        isLoading: false,
      })
    )
  ),
});

