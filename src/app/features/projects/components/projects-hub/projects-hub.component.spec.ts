import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Actions } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of, Subject } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { AuthActions } from '../../../auth/state/auth.actions';
import {
  ProjectsApiActions,
  ProjectsPageActions,
} from '../../state/projects.actions';
import { ProjectsHubComponent } from './projects-hub.component';

describe('ProjectsHubComponent', () => {
  let component: ProjectsHubComponent;
  let fixture: ComponentFixture<ProjectsHubComponent>;
  let storeMock: {
    select: ReturnType<typeof vi.fn>;
    dispatch: ReturnType<typeof vi.fn>;
  };
  let routerMock: {
    navigate: ReturnType<typeof vi.fn>;
  };
  let actionsSubject: Subject<unknown>;

  beforeEach(async () => {
    actionsSubject = new Subject();
    storeMock = {
      select: vi.fn().mockReturnValue(of([])),
      dispatch: vi.fn(),
    };
    routerMock = {
      navigate: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [ProjectsHubComponent],
      providers: [
        { provide: Store, useValue: storeMock },
        { provide: Router, useValue: routerMock },
        { provide: Actions, useValue: actionsSubject },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectsHubComponent);
    component = fixture.componentInstance;
  });

  it('Given component initialization, When ngOnInit runs, Then ProjectsPageActions.enter is dispatched', () => {
    fixture.detectChanges();
    expect(storeMock.dispatch).toHaveBeenCalledWith(ProjectsPageActions.enter());
  });

  it('Given openCreateModal call, Then isModalOpen is true', () => {
    component.openCreateModal();
    expect(component.isModalOpen()).toBe(true);
  });

  it('Given closeCreateModal call, Then isModalOpen is false and dismissError is dispatched', () => {
    component.isModalOpen.set(true);
    component.closeCreateModal();

    expect(component.isModalOpen()).toBe(false);
    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ProjectsPageActions.dismissError()
    );
  });

  it('Given handleCreateProject call, Then ProjectsPageActions.createProject is dispatched with payload', () => {
    const payload = { name: 'Alpha Project' };
    component.handleCreateProject(payload);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      ProjectsPageActions.createProject({ payload })
    );
  });

  it('Given createProjectSuccess action arrives, Then isModalOpen closes automatically', () => {
    component.isModalOpen.set(true);

    actionsSubject.next(
      ProjectsApiActions.createProjectSuccess({
        project: {
          id: '1',
          name: 'P',
          description: null,
          ownerId: 'u',
          myRole: 'OWNER',
          isArchived: false,
          membersCount: 1,
          createdAt: '2026-11-01',
        },
      })
    );

    expect(component.isModalOpen()).toBe(false);
  });

  it('Given handleSelectProject call, Then router navigates to /projects/:id', () => {
    component.handleSelectProject('proj-99');
    expect(routerMock.navigate).toHaveBeenCalledWith(['/projects', 'proj-99']);
  });

  it('Given logout call, Then AuthActions.logout is dispatched', () => {
    component.logout();
    expect(storeMock.dispatch).toHaveBeenCalledWith(AuthActions.logout());
  });
});

