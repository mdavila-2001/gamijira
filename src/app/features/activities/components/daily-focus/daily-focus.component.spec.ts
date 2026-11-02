import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { ActivitiesPageActions } from '../../state/activities.actions';
import { DailyFocusComponent } from './daily-focus.component';

describe('DailyFocusComponent', () => {
  let component: DailyFocusComponent;
  let fixture: ComponentFixture<DailyFocusComponent>;
  let storeMock: {
    select: ReturnType<typeof vi.fn>;
    dispatch: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    storeMock = {
      select: vi.fn().mockReturnValue(of([])),
      dispatch: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [DailyFocusComponent],
      providers: [
        provideRouter([]),
        { provide: Store, useValue: storeMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DailyFocusComponent);
    component = fixture.componentInstance;
  });

  it('Given initialization, When ngOnInit runs, Then enterDailyFocus is dispatched', () => {
    fixture.detectChanges();

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ActivitiesPageActions.enterDailyFocus()
    );
  });

  it('Given handleComplete call, Then completeActivity is dispatched with activity and project IDs', () => {
    component.handleComplete('act-77', 'proj-10');

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ActivitiesPageActions.completeActivity({
        payload: {
          projectId: 'proj-10',
          activityId: 'act-77',
        },
      })
    );
  });

  it('Given dismissLevelUp call, Then dismissLevelUp action is dispatched', () => {
    component.dismissLevelUp();

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ActivitiesPageActions.dismissLevelUp()
    );
  });
});

