import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  ActivityProgress,
  MemberContribution,
  ProjectSummary,
  ProjectTrends,
} from '../../../core/models/report.model';
import { ReportsService } from './reports.service';

describe('ReportsService', () => {
  let service: ReportsService;
  let httpTesting: HttpTestingController;

  const mockSummary: ProjectSummary = {
    projectId: 'proj-1',
    totalActivities: 30,
    completedTasks: 15,
    pendingTasks: 10,
    inProgressTasks: 5,
    completionPercentage: 50,
    restExcusedTasks: 0,
    totalXpGenerated: 750,
    activeMembersCount: 4,
  };

  const mockTrends: ProjectTrends = {
    projectId: 'proj-1',
    from: '2026-10-27',
    to: '2026-11-02',
    totalDataPoints: 7,
    series: [
      {
        date: '2026-10-30',
        completedCount: 5,
        totalScheduledCount: 8,
        xpEarned: 250,
      },
    ],
  };

  const mockMembers: MemberContribution[] = [
    {
      userId: 'u1',
      username: 'alice',
      fullName: 'Alice Smith',
      assignedTasksCount: 10,
      completedTasksCount: 8,
      completionPercentage: 80,
      totalXpContributed: 400,
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ReportsService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(ReportsService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('getSummary should issue a GET request to /api/v1/projects/:id/reports/summary', () => {
    service.getSummary('proj-1').subscribe((summary) => {
      expect(summary).toEqual(mockSummary);
    });

    const req = httpTesting.expectOne('/api/v1/projects/proj-1/reports/summary');
    expect(req.request.method).toBe('GET');
    req.flush(mockSummary);
  });

  it('getTrends should issue a GET request with from and to query parameters', () => {
    service.getTrends('proj-1', '2026-10-27', '2026-11-02').subscribe((trends) => {
      expect(trends).toEqual(mockTrends);
    });

    const req = httpTesting.expectOne(
      (r) =>
        r.url === '/api/v1/projects/proj-1/reports/trends' &&
        r.params.get('from') === '2026-10-27' &&
        r.params.get('to') === '2026-11-02'
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockTrends);
  });

  it('getMemberContributions should issue a GET request to /api/v1/projects/:id/reports/members', () => {
    service.getMemberContributions('proj-1').subscribe((members) => {
      expect(members).toEqual(mockMembers);
    });

    const req = httpTesting.expectOne('/api/v1/projects/proj-1/reports/members');
    expect(req.request.method).toBe('GET');
    req.flush(mockMembers);
  });

  it('getActivityProgress should issue a GET request to /api/v1/projects/:id/reports/activities', () => {
    const mockActivities: ActivityProgress[] = [
      {
        activityId: 'act-1',
        title: 'Leer',
        activityType: 'ONCE',
        assignedToUsername: 'alice',
        xpReward: 50,
        scheduledCount: 1,
        completedCount: 1,
        inProgressCount: 0,
        pendingCount: 0,
        completionPercentage: 100,
        totalXpEarned: 50,
        lastCompletedAt: '2026-11-15T10:00:00.000Z',
      },
    ];

    service.getActivityProgress('proj-1').subscribe((activities) => {
      expect(activities).toEqual(mockActivities);
    });

    const req = httpTesting.expectOne('/api/v1/projects/proj-1/reports/activities');
    expect(req.request.method).toBe('GET');
    req.flush(mockActivities);
  });
});
