import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import {
  ActivityItem,
  CompletionResponse,
  CreateActivityPayload,
  UpdateActivityPayload,
} from '../../../core/models/activity.model';
import { ActivitiesService } from './activities.service';

describe('ActivitiesService', () => {
  let service: ActivitiesService;
  let httpTesting: HttpTestingController;

  const mockActivity: ActivityItem = {
    activityId: 'act-1',
    projectId: 'proj-1',
    title: 'Daily Standup',
    activityType: 'RECURRING',
    xpReward: 50,
    executionDate: '2026-11-02',
    status: 'PENDING',
    xpEarned: 0,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ActivitiesService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(ActivitiesService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('getTodayActivities() should send GET to /api/v1/projects/:id/activities/today', () => {
    service.getTodayActivities('proj-1', '2026-11-02').subscribe((res) => {
      expect(res).toEqual([mockActivity]);
    });

    const req = httpTesting.expectOne(
      '/api/v1/projects/proj-1/activities/today?date=2026-11-02'
    );
    expect(req.request.method).toBe('GET');
    req.flush([mockActivity]);
  });

  it('getMyDailyActivities() should send GET to /api/v1/activities/my-daily', () => {
    service.getMyDailyActivities().subscribe((res) => {
      expect(res).toEqual([mockActivity]);
    });

    const req = httpTesting.expectOne('/api/v1/activities/my-daily');
    expect(req.request.method).toBe('GET');
    req.flush([mockActivity]);
  });

  it('createActivity() should send POST to /api/v1/projects/:id/activities', () => {
    const payload: CreateActivityPayload = {
      projectId: 'proj-1',
      title: 'Review Code',
      activityType: 'ONCE',
      xpReward: 100,
    };

    service.createActivity(payload).subscribe((res) => {
      expect(res).toEqual(mockActivity);
    });

    const req = httpTesting.expectOne('/api/v1/projects/proj-1/activities');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(mockActivity);
  });

  it('updateActivity() should send PATCH to /api/v1/projects/:id/activities/:activityId', () => {
    const payload: UpdateActivityPayload = {
      title: 'Updated Standup',
      description: 'New description',
      activityType: 'ONCE',
      dueDate: '2026-11-10',
      assignedTo: null,
    };

    service.updateActivity('proj-1', 'act-1', payload).subscribe((res) => {
      expect(res.title).toBe('Updated Standup');
      expect(res.activityId).toBe('act-1');
    });

    const req = httpTesting.expectOne('/api/v1/projects/proj-1/activities/act-1');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual(payload);
    req.flush({
      id: 'act-1',
      projectId: 'proj-1',
      title: 'Updated Standup',
      description: 'New description',
      activityType: 'ONCE',
      dueDate: '2026-11-10',
      xpReward: 50,
    });
  });

  it('completeActivity() should send POST to /api/v1/projects/:id/activities/:id/complete', () => {
    const mockResponse: CompletionResponse = {
      logId: 'log-1',
      activityId: 'act-1',
      status: 'COMPLETED',
      xpEarned: 125,
      baseXp: 100,
      streakMultiplier: 1.25,
      currentStreak: 3,
      newTotalXp: 1500,
      currentLevel: 4,
      levelUp: true,
      completedAt: '2026-11-02T12:00:00Z',
      rewardWithheld: false,
      coinsEarned: 0,
      coinBalance: 0,
      beneficiaryUserId: 'user-1',
    };

    service.completeActivity('proj-1', 'act-1', '2026-11-02').subscribe((res) => {
      expect(res).toEqual(mockResponse);
    });

    const req = httpTesting.expectOne(
      '/api/v1/projects/proj-1/activities/act-1/complete'
    );
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ executionDate: '2026-11-02' });
    req.flush(mockResponse);
  });
});

