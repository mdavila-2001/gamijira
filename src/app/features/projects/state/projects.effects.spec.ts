import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { Observable, of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { Project } from '../../../core/models/project.model';
import { ProjectsService } from '../services/projects.service';
import {
  ProjectsApiActions,
  ProjectsPageActions,
} from './projects.actions';
import { ProjectsEffects } from './projects.effects';

describe('ProjectsEffects', () => {
  let effects: ProjectsEffects;
  let actions$: Observable<Action>;
  let projectsServiceMock: {
    getProjects: ReturnType<typeof vi.fn>;
    createProject: ReturnType<typeof vi.fn>;
  };

  const mockProject: Project = {
    id: 'proj-1',
    name: 'GamiJira',
    description: 'Gamified Jira clone',
    ownerId: 'user-1',
    myRole: 'OWNER',
    isArchived: false,
    membersCount: 2,
    createdAt: '2026-11-01T10:00:00.000Z',
  };

  beforeEach(() => {
    projectsServiceMock = {
      getProjects: vi.fn(),
      createProject: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        ProjectsEffects,
        provideMockActions(() => actions$),
        { provide: ProjectsService, useValue: projectsServiceMock },
      ],
    });

    effects = TestBed.inject(ProjectsEffects);
  });

  it('Given ProjectsPageActions.enter, When getProjects succeeds, Then loadProjects$ emits loadProjectsSuccess', () => {
    projectsServiceMock.getProjects.mockReturnValue(of([mockProject]));
    actions$ = of(ProjectsPageActions.enter());

    const emittedActions: Action[] = [];
    effects.loadProjects$.subscribe((action) => emittedActions.push(action));

    expect(projectsServiceMock.getProjects).toHaveBeenCalled();
    expect(emittedActions).toEqual([
      ProjectsApiActions.loadProjectsSuccess({ projects: [mockProject] }),
    ]);
  });

  it('Given ProjectsPageActions.enter, When getProjects fails, Then loadProjects$ emits loadProjectsFailure', () => {
    projectsServiceMock.getProjects.mockReturnValue(
      throwError(() => ({ error: { message: 'Server unreachable' } }))
    );
    actions$ = of(ProjectsPageActions.enter());

    const emittedActions: Action[] = [];
    effects.loadProjects$.subscribe((action) => emittedActions.push(action));

    expect(emittedActions).toEqual([
      ProjectsApiActions.loadProjectsFailure({ error: 'Server unreachable' }),
    ]);
  });

  it('Given ProjectsPageActions.createProject, When createProject succeeds, Then createProject$ emits createProjectSuccess', () => {
    projectsServiceMock.createProject.mockReturnValue(of(mockProject));
    actions$ = of(
      ProjectsPageActions.createProject({
        payload: { name: 'GamiJira', description: 'Gamified Jira clone' },
      })
    );

    const emittedActions: Action[] = [];
    effects.createProject$.subscribe((action) => emittedActions.push(action));

    expect(projectsServiceMock.createProject).toHaveBeenCalledWith({
      name: 'GamiJira',
      description: 'Gamified Jira clone',
    });
    expect(emittedActions).toEqual([
      ProjectsApiActions.createProjectSuccess({
        project: { ...mockProject, completedTasksCount: 0, totalTasksCount: 0 },
      }),
    ]);
  });

  it('Given ProjectsPageActions.createProject, When createProject fails, Then createProject$ emits createProjectFailure', () => {
    projectsServiceMock.createProject.mockReturnValue(
      throwError(() => ({ error: { message: 'Name already taken' } }))
    );
    actions$ = of(
      ProjectsPageActions.createProject({
        payload: { name: 'Duplicate' },
      })
    );

    const emittedActions: Action[] = [];
    effects.createProject$.subscribe((action) => emittedActions.push(action));

    expect(emittedActions).toEqual([
      ProjectsApiActions.createProjectFailure({ error: 'Name already taken' }),
    ]);
  });
});

