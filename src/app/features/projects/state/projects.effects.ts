import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, exhaustMap, map, switchMap } from 'rxjs/operators';
import { ProjectsService } from '../services/projects.service';
import { ProjectsApiActions, ProjectsPageActions } from './projects.actions';

@Injectable()
export class ProjectsEffects {
  private readonly actions$ = inject(Actions);
  private readonly projectsService = inject(ProjectsService);

  loadProjects$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsPageActions.enter),
      switchMap(() =>
        this.projectsService.getProjects().pipe(
          map((projects) => ProjectsApiActions.loadProjectsSuccess({ projects })),
          catchError((err: { error?: { message?: string }; message?: string }) => {
            const errorMessage =
              err.error?.message || err.message || 'Error loading projects';
            return of(ProjectsApiActions.loadProjectsFailure({ error: errorMessage }));
          })
        )
      )
    )
  );

  createProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsPageActions.createProject),
      exhaustMap(({ payload }) =>
        this.projectsService.createProject(payload).pipe(
          // POST /projects devuelve la entidad sin los campos calculados del listado:
          // quien crea el proyecto es OWNER y es su único miembro.
          map((project) =>
            ProjectsApiActions.createProjectSuccess({
              project: {
                ...project,
                myRole: project.myRole ?? 'OWNER',
                membersCount: project.membersCount ?? 1,
                completedTasksCount: project.completedTasksCount ?? 0,
                totalTasksCount: project.totalTasksCount ?? 0,
              },
            })
          ),
          catchError((err: { error?: { message?: string }; message?: string }) => {
            const errorMessage =
              err.error?.message || err.message || 'Error creating project';
            return of(ProjectsApiActions.createProjectFailure({ error: errorMessage }));
          })
        )
      )
    )
  );
  updateProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsPageActions.updateProject),
      exhaustMap(({ projectId, payload }) =>
        this.projectsService.updateProject(projectId, payload).pipe(
          map((project) => ProjectsApiActions.updateProjectSuccess({ project })),
          catchError((err: { error?: { message?: string }; message?: string }) =>
            of(
              ProjectsApiActions.updateProjectFailure({
                error: err.error?.message || err.message || 'Error updating project',
              })
            )
          )
        )
      )
    )
  );

  archiveProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsPageActions.archiveProject),
      exhaustMap(({ projectId }) =>
        this.projectsService.updateProject(projectId, { isArchived: true }).pipe(
          map(() => ProjectsApiActions.archiveProjectSuccess({ projectId })),
          catchError((err: { error?: { message?: string }; message?: string }) =>
            of(
              ProjectsApiActions.archiveProjectFailure({
                error: err.error?.message || err.message || 'Error archiving project',
              })
            )
          )
        )
      )
    )
  );
}

