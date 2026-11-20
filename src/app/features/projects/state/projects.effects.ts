import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, exhaustMap, map, switchMap } from 'rxjs/operators';
import { extractHttpErrorMessage } from '../../../core/utils/http-error.utils';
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
          catchError((err: unknown) =>
            of(
              ProjectsApiActions.loadProjectsFailure({
                error: extractHttpErrorMessage(err, 'Error al cargar los proyectos.'),
              })
            )
          )
        )
      )
    )
  );

  createProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsPageActions.createProject),
      exhaustMap(({ payload }) =>
        this.projectsService.createProject(payload).pipe(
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
          catchError((err: unknown) =>
            of(
              ProjectsApiActions.createProjectFailure({
                error: extractHttpErrorMessage(err, 'Error al crear el proyecto.'),
              })
            )
          )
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
          catchError((err: unknown) =>
            of(
              ProjectsApiActions.updateProjectFailure({
                error: extractHttpErrorMessage(err, 'Error al actualizar el proyecto.'),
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
          catchError((err: unknown) =>
            of(
              ProjectsApiActions.archiveProjectFailure({
                error: extractHttpErrorMessage(err, 'Error al archivar el proyecto.'),
              })
            )
          )
        )
      )
    )
  );
}

