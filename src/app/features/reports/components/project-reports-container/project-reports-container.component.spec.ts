import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { Action } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ReportsPageActions } from '../../state/reports.actions';
import { initialReportsState } from '../../state/reports.state';
import { ProjectReportsContainerComponent } from './project-reports-container.component';

describe('ProjectReportsContainerComponent', () => {
  let component: ProjectReportsContainerComponent;
  let fixture: ComponentFixture<ProjectReportsContainerComponent>;
  let store: MockStore;
  let dispatchSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectReportsContainerComponent],
      providers: [
        provideRouter([]),
        provideMockStore({
          initialState: {
            reports: initialReportsState,
          },
        }),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: 'proj-42' }),
            },
          },
        },
      ],
    }).compileComponents();

    store = TestBed.inject(MockStore);
    dispatchSpy = vi.spyOn(store, 'dispatch');

    fixture = TestBed.createComponent(ProjectReportsContainerComponent);
    component = fixture.componentInstance;
  });

  it('Given route projectId, When ngOnInit runs, Then dispatches ReportsPageActions.enter', () => {
    component.ngOnInit();

    expect(component.projectId).toBe('proj-42');
    expect(dispatchSpy).toHaveBeenCalledWith(
      ReportsPageActions.enter({ projectId: 'proj-42' })
    );
  });

  it('Given preset changed, When onRangeChange is invoked, Then dispatches changeDatePreset', () => {
    component.projectId = 'proj-42';
    component.onRangeChange('LAST_30_DAYS');

    expect(dispatchSpy).toHaveBeenCalledWith(
      ReportsPageActions.changeDatePreset({
        projectId: 'proj-42',
        preset: 'LAST_30_DAYS',
      })
    );
  });

  it('Given refresh clicked, When onRefresh is invoked, Then dispatches refreshData', () => {
    component.projectId = 'proj-42';
    component.onRefresh();

    expect(dispatchSpy).toHaveBeenCalledWith(
      ReportsPageActions.refreshData({
        projectId: 'proj-42',
      })
    );
  });
});

