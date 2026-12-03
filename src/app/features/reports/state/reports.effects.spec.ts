import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Observable, of, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ActivityProgress,
  MemberContribution,
  ProjectSummary,
  ProjectTrends,
} from '../../../core/models/report.model';
import { ReportsService } from '../services/reports.service';
import { ReportsApiActions, ReportsPageActions } from './reports.actions';
import { ReportsEffects } from './reports.effects';
import { reportsFeature } from './reports.feature';
import { initialReportsState } from './reports.state';

describe('ReportsEffects', () => {
  // Los selectores fijados con provideMockStore son globales: sin esto se filtran a otros archivos de pruebas.
  afterEach(() => {
    reportsFeature.selectDateRange.clearResult();
  });

  let effects: ReportsEffects;
  let actions$: Observable<Action>;
  let store: MockStore;
  let reportsServiceMock: {
    getSummary: ReturnType<typeof vi.fn>;
    getTrends: ReturnType<typeof vi.fn>;
    getMemberContributions: ReturnType<typeof vi.fn>;
    getActivityProgress: ReturnType<typeof vi.fn>;
  };

  const mockActivities: ActivityProgress[] = [
    {
      activityId: 'act-1',
      title: 'Leer',
      activityType: 'RECURRING',
      assignedToUsername: null,
      xpReward: 50,
      scheduledCount: 4,
      completedCount: 3,
      inProgressCount: 0,
      pendingCount: 1,
      completionPercentage: 75,
      totalXpEarned: 150,
      lastCompletedAt: null,
    },
  ];

  const mockSummary: ProjectSummary = {
    projectId: 'proj-1',
    totalActivities: 20,
    completedTasks: 10,
    pendingTasks: 5,
    inProgressTasks: 5,
    completionPercentage: 50,
    restExcusedTasks: 0,
    totalXpGenerated: 500,
    activeMembersCount: 2,
  };

  const mockTrends: ProjectTrends = {
    projectId: 'proj-1',
    from: '2026-10-04',
    to: '2026-11-03',
    totalDataPoints: 30,
    series: [
      {
        date: '2026-10-30',
        completedCount: 4,
        totalScheduledCount: 6,
        xpEarned: 200,
      },
    ],
  };

  const mockMembers: MemberContribution[] = [
    {
      userId: 'u1',
      username: 'jdoe',
      fullName: 'John Doe',
      assignedTasksCount: 10,
      completedTasksCount: 6,
      completionPercentage: 60,
      totalXpContributed: 300,
    },
  ];

  beforeEach(() => {
    reportsServiceMock = {
      getSummary: vi.fn(),
      getTrends: vi.fn(),
      getMemberContributions: vi.fn(),
      getActivityProgress: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        ReportsEffects,
        provideMockActions(() => actions$),
        provideMockStore({
          initialState: {
            reports: initialReportsState,
          },
        }),
        { provide: ReportsService, useValue: reportsServiceMock },
      ],
    });

    effects = TestBed.inject(ReportsEffects);
    store = TestBed.inject(MockStore);
  });

  describe('loadReportsOnEnter$', () => {
    it('Given ReportsPageActions.enter, When all requests succeed, Then emits loadReportsSuccess', () => {
      reportsServiceMock.getSummary.mockReturnValue(of(mockSummary));
      reportsServiceMock.getTrends.mockReturnValue(of(mockTrends));
      reportsServiceMock.getMemberContributions.mockReturnValue(of(mockMembers));
      reportsServiceMock.getActivityProgress.mockReturnValue(of(mockActivities));

      actions$ = of(ReportsPageActions.enter({ projectId: 'proj-1' }));

      const emitted: Action[] = [];
      effects.loadReportsOnEnter$.subscribe((action) => emitted.push(action));

      expect(reportsServiceMock.getSummary).toHaveBeenCalledWith('proj-1');
      expect(reportsServiceMock.getTrends).toHaveBeenCalledWith(
        'proj-1',
        initialReportsState.dateRange.from,
        initialReportsState.dateRange.to
      );
      expect(reportsServiceMock.getMemberContributions).toHaveBeenCalledWith('proj-1');
      expect(reportsServiceMock.getActivityProgress).toHaveBeenCalledWith('proj-1');
      expect(emitted).toEqual([
        ReportsApiActions.loadReportsSuccess({
          summary: mockSummary,
          trends: mockTrends,
          members: mockMembers,
          activities: mockActivities,
        }),
      ]);
    });

    it('Given ReportsPageActions.enter, When a service fails, Then emits loadReportsFailure', () => {
      reportsServiceMock.getSummary.mockReturnValue(
        throwError(() => ({ error: { message: 'Failed to load summary' } }))
      );
      reportsServiceMock.getTrends.mockReturnValue(of(mockTrends));
      reportsServiceMock.getMemberContributions.mockReturnValue(of(mockMembers));
      reportsServiceMock.getActivityProgress.mockReturnValue(of(mockActivities));

      actions$ = of(ReportsPageActions.enter({ projectId: 'proj-1' }));

      const emitted: Action[] = [];
      effects.loadReportsOnEnter$.subscribe((action) => emitted.push(action));

      expect(emitted).toEqual([
        ReportsApiActions.loadReportsFailure({
          error: 'Failed to load summary',
        }),
      ]);
    });
  });

  describe('loadTrendsOnDateChange$', () => {
    it('Given changeDatePreset action with LAST_30_DAYS, When getTrends succeeds, Then emits loadTrendsSuccess with updated trends', () => {
      const customDateRange = {
        preset: 'LAST_30_DAYS' as const,
        from: '2026-10-04',
        to: '2026-11-03',
      };
      store.overrideSelector(reportsFeature.selectDateRange, customDateRange);

      reportsServiceMock.getTrends.mockReturnValue(of(mockTrends));

      actions$ = of(
        ReportsPageActions.changeDatePreset({
          projectId: 'proj-1',
          preset: 'LAST_30_DAYS',
        })
      );

      const emitted: Action[] = [];
      effects.loadTrendsOnDateChange$.subscribe((action) => emitted.push(action));

      expect(reportsServiceMock.getTrends).toHaveBeenCalledWith(
        'proj-1',
        '2026-10-04',
        '2026-11-03'
      );
      expect(emitted).toEqual([
        ReportsApiActions.loadTrendsSuccess({ trends: mockTrends }),
      ]);
    });

    it('Given changeDatePreset action, When getTrends fails, Then emits loadTrendsFailure', () => {
      reportsServiceMock.getTrends.mockReturnValue(
        throwError(() => ({ error: { message: 'Network error on trends' } }))
      );

      actions$ = of(
        ReportsPageActions.changeDatePreset({
          projectId: 'proj-1',
          preset: 'LAST_7_DAYS',
        })
      );

      const emitted: Action[] = [];
      effects.loadTrendsOnDateChange$.subscribe((action) => emitted.push(action));

      expect(emitted).toEqual([
        ReportsApiActions.loadTrendsFailure({
          error: 'Network error on trends',
        }),
      ]);
    });
  });
});

