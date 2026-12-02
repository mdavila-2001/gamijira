import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, exhaustMap, map, switchMap } from 'rxjs/operators';
import { extractHttpErrorMessage } from '../../../core/utils/http-error.utils';
import { ProjectsService } from '../services/projects.service';
import { MembersApiActions, MembersPageActions } from './members.actions';

/** El buscador de usuarios del backend exige al menos 2 caracteres. */
export const MIN_USER_SEARCH_LENGTH = 2;

@Injectable()
export class MembersEffects {
  private readonly actions$ = inject(Actions);
  private readonly projectsService = inject(ProjectsService);

  loadMembers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MembersPageActions.loadMembers),
      switchMap(({ projectId }) =>
        this.projectsService.getProjectById(projectId).pipe(
          map((project) =>
            MembersApiActions.loadMembersSuccess({
              projectId,
              projectName: project.name,
              members: project.members ?? [],
            })
          ),
          catchError((err: unknown) =>
            of(
              MembersApiActions.loadMembersFailure({
                error: extractHttpErrorMessage(err, 'No se pudieron cargar los miembros.'),
              })
            )
          )
        )
      )
    )
  );

  searchUsers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MembersPageActions.searchUsers),
      // switchMap descarta la búsqueda anterior si el usuario sigue escribiendo.
      switchMap(({ term }) =>
        term.trim().length < MIN_USER_SEARCH_LENGTH
          ? of(MembersPageActions.clearSearch())
          : this.projectsService.searchUsers(term).pipe(
              map((users) => MembersApiActions.searchUsersSuccess({ users })),
              catchError(() => of(MembersApiActions.searchUsersFailure()))
            )
      )
    )
  );

  addMember$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MembersPageActions.addMember),
      exhaustMap(({ projectId, payload }) =>
        this.projectsService.addMember(projectId, payload).pipe(
          map(() => MembersApiActions.changeMembersSuccess({ projectId })),
          catchError((err: unknown) =>
            of(
              MembersApiActions.changeMembersFailure({
                error: extractHttpErrorMessage(err, 'Error al vincular el miembro.'),
              })
            )
          )
        )
      )
    )
  );

  removeMember$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MembersPageActions.removeMember),
      exhaustMap(({ projectId, userId }) =>
        this.projectsService.removeMember(projectId, userId).pipe(
          map(() => MembersApiActions.changeMembersSuccess({ projectId })),
          catchError((err: unknown) =>
            of(
              MembersApiActions.changeMembersFailure({
                error: extractHttpErrorMessage(err, 'Error al quitar el miembro.'),
              })
            )
          )
        )
      )
    )
  );

  /** Tras vincular o quitar a alguien se recarga la lista desde el servidor. */
  reloadAfterChange$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MembersApiActions.changeMembersSuccess),
      map(({ projectId }) => MembersPageActions.loadMembers({ projectId }))
    )
  );
}
