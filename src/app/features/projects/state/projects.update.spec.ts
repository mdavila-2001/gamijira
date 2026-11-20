import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { firstValueFrom, Observable, of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { Project } from '../../../core/models/project.model';
import { ProjectsService } from '../services/projects.service';
import { ProjectsApiActions, ProjectsPageActions } from './projects.actions';
import { ProjectsEffects } from './projects.effects';
import { projectsReducer } from './projects.feature';
import { projectAdapter, initialProjectsState } from './projects.state';

const project: Project = {
  id: 'p1',
  name: 'Viejo',
  description: null,
  ownerId: 'u1',
  myRole: 'OWNER',
  isArchived: false,
  membersCount: 2,
  completedTasksCount: 1,
  totalTasksCount: 4,
  createdAt: '2026-11-01T00:00:00Z',
};

function setup(actions: Observable<Action>, service: Partial<ProjectsService>) {
  TestBed.configureTestingModule({
    providers: [
      ProjectsEffects,
      provideMockActions(() => actions),
      { provide: ProjectsService, useValue: service },
    ],
  });
  return TestBed.inject(ProjectsEffects);
}

describe('projects update / archive', () => {
  const seeded = projectAdapter.setAll([project], initialProjectsState);

  it('update success changes only the editable fields and keeps counters and role', () => {
    const state = projectsReducer(
      seeded,
      ProjectsApiActions.updateProjectSuccess({
        project: { ...project, name: 'Nuevo', description: 'desc' },
      })
    );
    expect(state.entities['p1']).toMatchObject({
      name: 'Nuevo',
      description: 'desc',
      myRole: 'OWNER',
      membersCount: 2,
      totalTasksCount: 4,
    });
    expect(state.isSubmitting).toBe(false);
  });

  it('archive success removes the project from the list', () => {
    const state = projectsReducer(seeded, ProjectsApiActions.archiveProjectSuccess({ projectId: 'p1' }));
    expect(state.ids).toEqual([]);
  });

  it('failures keep the project and expose the error', () => {
    const state = projectsReducer(seeded, ProjectsApiActions.archiveProjectFailure({ error: 'x' }));
    expect(state.ids).toEqual(['p1']);
    expect(state.error).toBe('x');
  });

  it('updateProject effect calls PATCH with the payload', async () => {
    const service = { updateProject: vi.fn().mockReturnValue(of(project)) };
    const effects = setup(
      of(ProjectsPageActions.updateProject({ projectId: 'p1', payload: { name: 'Nuevo' } })),
      service
    );

    const result = await firstValueFrom(effects.updateProject$);

    expect(service.updateProject).toHaveBeenCalledWith('p1', { name: 'Nuevo' });
    expect(result).toEqual(ProjectsApiActions.updateProjectSuccess({ project }));
  });

  it('archiveProject effect sends isArchived true and reports the id', async () => {
    const service = { updateProject: vi.fn().mockReturnValue(of(project)) };
    const effects = setup(of(ProjectsPageActions.archiveProject({ projectId: 'p1' })), service);

    const result = await firstValueFrom(effects.archiveProject$);

    expect(service.updateProject).toHaveBeenCalledWith('p1', { isArchived: true });
    expect(result).toEqual(ProjectsApiActions.archiveProjectSuccess({ projectId: 'p1' }));
  });

  it('archiveProject effect maps errors to a failure action', async () => {
    const service = {
      updateProject: vi.fn().mockReturnValue(throwError(() => ({ error: { message: 'Forbidden' } }))),
    };
    const effects = setup(of(ProjectsPageActions.archiveProject({ projectId: 'p1' })), service);

    const result = await firstValueFrom(effects.archiveProject$);

    expect(result).toEqual(
      ProjectsApiActions.archiveProjectFailure({
        error: 'No tienes permisos para realizar esta acción.',
      })
    );
  });
  it('createProject effect fills OWNER defaults missing in the POST response', async () => {
    const raw = {
      id: 'p9',
      name: 'Nuevo',
      description: null,
      ownerId: 'u1',
      isArchived: false,
      createdAt: '2026-11-16T00:00:00Z',
    } as unknown as Project;
    const service = { createProject: vi.fn().mockReturnValue(of(raw)) };
    const effects = setup(
      of(ProjectsPageActions.createProject({ payload: { name: 'Nuevo' } })),
      service
    );

    const result = await firstValueFrom(effects.createProject$);

    expect(result).toEqual(
      ProjectsApiActions.createProjectSuccess({
        project: { ...raw, myRole: 'OWNER', membersCount: 1, completedTasksCount: 0, totalTasksCount: 0 },
      })
    );
  });
});
