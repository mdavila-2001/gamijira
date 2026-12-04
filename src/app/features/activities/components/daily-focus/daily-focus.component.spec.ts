import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { todayUtc } from '../../../../core/utils/date.utils';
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

  it('Given initialization, When ngOnInit runs, Then enterDailyFocus is dispatched for today (UTC)', () => {
    fixture.detectChanges();

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ActivitiesPageActions.enterDailyFocus({ date: todayUtc() })
    );
  });

  it('Given handleComplete call, Then completeActivity is dispatched with the occurrence date', () => {
    component.handleComplete('act-77', 'proj-10', '2026-12-06');

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ActivitiesPageActions.completeActivity({
        payload: {
          projectId: 'proj-10',
          activityId: 'act-77',
          executionDate: '2026-12-06',
        },
      })
    );
  });

  it('Given a later day is picked, Then that day is loaded and the ahead note explains the reward counts today', () => {
    fixture.detectChanges();
    const later = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('[data-testid="day-strip"] button')[2];

    later.click();
    fixture.detectChanges();

    expect(component.isAhead()).toBe(true);
    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ActivitiesPageActions.enterDailyFocus({ date: component.selectedDate() })
    );
    expect((fixture.nativeElement as HTMLElement).querySelector('[data-testid="ahead-note"]')?.textContent).toContain('se suman hoy');
  });

  it('Given dismissLevelUp call, Then dismissLevelUp action is dispatched', () => {
    component.dismissLevelUp();

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ActivitiesPageActions.dismissLevelUp()
    );
  });
});

