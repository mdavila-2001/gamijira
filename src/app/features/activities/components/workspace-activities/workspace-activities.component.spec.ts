import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { Actions } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of, Subject } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import {
  ActivitiesApiActions,
  ActivitiesPageActions,
} from '../../state/activities.actions';
import { WorkspaceActivitiesComponent } from './workspace-activities.component';

describe('WorkspaceActivitiesComponent', () => {
  let component: WorkspaceActivitiesComponent;
  let fixture: ComponentFixture<WorkspaceActivitiesComponent>;
  let storeMock: {
    select: ReturnType<typeof vi.fn>;
    dispatch: ReturnType<typeof vi.fn>;
  };
  let actionsSubject: Subject<unknown>;

  beforeEach(async () => {
    actionsSubject = new Subject();
    storeMock = {
      select: vi.fn().mockReturnValue(of([])),
      dispatch: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [WorkspaceActivitiesComponent],
      providers: [
        provideRouter([]),
        { provide: Store, useValue: storeMock },
        { provide: Actions, useValue: actionsSubject },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: (key: string) => (key === 'id' ? 'proj-123' : null),
              },
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkspaceActivitiesComponent);
    component = fixture.componentInstance;
  });

  it('Given component initialization, When ngOnInit runs, Then enterProjectWorkspace is dispatched with route projectId', () => {
    fixture.detectChanges();

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ActivitiesPageActions.enterProjectWorkspace({ projectId: 'proj-123' })
    );
  });

  it('Given handleComplete call, Then completeActivity is dispatched', () => {
    component.projectId = 'proj-123';
    component.handleComplete('act-55');

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ActivitiesPageActions.completeActivity({
        payload: { projectId: 'proj-123', activityId: 'act-55', executionDate: component.selectedDate() },
      })
    );
  });

  it('Given a later day is picked, Then the board loads that day and completing sends that date', () => {
    fixture.detectChanges();
    component.selectDate('2099-01-03');

    expect(component.isAhead()).toBe(true);
    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ActivitiesPageActions.enterProjectWorkspace({ projectId: 'proj-123', date: '2099-01-03' })
    );

    component.handleComplete('act-56');
    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ActivitiesPageActions.completeActivity({
        payload: { projectId: 'proj-123', activityId: 'act-56', executionDate: '2099-01-03' },
      })
    );
  });

  it('Given handleCreate call, Then createActivity is dispatched', () => {
    const payload = {
      projectId: 'proj-123',
      title: 'Review Task',
      activityType: 'ONCE' as const,
      xpReward: 50,
    };
    component.handleCreate(payload);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ActivitiesPageActions.createActivity({ payload })
    );
  });

  it('Given createActivitySuccess, Then isDrawerOpen closes automatically', () => {
    component.isDrawerOpen.set(true);

    actionsSubject.next(
      ActivitiesApiActions.createActivitySuccess({
        activity: {
          activityId: '1',
          projectId: 'proj-123',
          title: 'T',
          activityType: 'ONCE',
          xpReward: 50,
          executionDate: '2026-11-02',
          status: 'PENDING',
          xpEarned: 0,
        },
      })
    );

    expect(component.isDrawerOpen()).toBe(false);
  });

  it('Given dismissLevelUp call, Then dismissLevelUp is dispatched', () => {
    component.dismissLevelUp();

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ActivitiesPageActions.dismissLevelUp()
    );
  });
});

