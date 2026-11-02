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
          map((project) => ProjectsApiActions.createProjectSuccess({ project })),
          catchError((err: { error?: { message?: string }; message?: string }) => {
            const errorMessage =
              err.error?.message || err.message || 'Error creating project';
            return of(ProjectsApiActions.createProjectFailure({ error: errorMessage }));
          })
        )
      )
    )
  );
}

