import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { Observable, of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { Project, ProjectMember, UserSearchItem } from '../../../core/models/project.model';
import { ProjectsService } from '../services/projects.service';
import { MembersApiActions, MembersPageActions } from './members.actions';
import { MembersEffects } from './members.effects';

describe('MembersEffects', () => {
  const member: ProjectMember = { id: 'm1', projectId: 'p1', userId: 'u1', role: 'OWNER', joinedAt: '2026-12-02' };
  const project = { id: 'p1', name: 'Feria', members: [member] } as unknown as Project;
  const user: UserSearchItem = { id: 'u2', username: 'beto', email: 'b@t.l', firstName: 'Beto', paternalSurname: 'Q' };

  function setup(actions: Observable<Action>, service: Partial<Record<keyof ProjectsService, unknown>>) {
    TestBed.configureTestingModule({
      providers: [
        MembersEffects,
        provideMockActions(() => actions),
        { provide: ProjectsService, useValue: service },
      ],
    });
    return TestBed.inject(MembersEffects);
  }
  const collect = (stream: Observable<Action>): Action[] => {
    const out: Action[] = [];
    stream.subscribe((a) => out.push(a));
    return out;
  };

  it('loadMembers trae el proyecto y emite nombre y miembros', () => {
    const effects = setup(of(MembersPageActions.loadMembers({ projectId: 'p1' })), {
      getProjectById: vi.fn(() => of(project)),
    });

    expect(collect(effects.loadMembers$)).toEqual([
      MembersApiActions.loadMembersSuccess({ projectId: 'p1', projectName: 'Feria', members: [member] }),
    ]);
  });

  it('loadMembers emite un fallo con mensaje si el servidor responde con error', () => {
    const error = new HttpErrorResponse({ status: 403, error: { message: 'Forbidden' } });
    const effects = setup(of(MembersPageActions.loadMembers({ projectId: 'p1' })), {
      getProjectById: vi.fn(() => throwError(() => error)),
    });

    const out = collect(effects.loadMembers$);

    expect(out).toHaveLength(1);
    expect(out[0].type).toBe(MembersApiActions.loadMembersFailure.type);
  });

  it('searchUsers no llama al servidor con menos de 2 caracteres y limpia los resultados', () => {
    const searchUsers = vi.fn(() => of([user]));
    const effects = setup(of(MembersPageActions.searchUsers({ term: ' a ' })), { searchUsers });

    expect(collect(effects.searchUsers$)).toEqual([MembersPageActions.clearSearch()]);
    expect(searchUsers).not.toHaveBeenCalled();
  });

  it('searchUsers con 2 o más caracteres devuelve los usuarios y un error vacía la lista', () => {
    const ok = setup(of(MembersPageActions.searchUsers({ term: 'be' })), { searchUsers: vi.fn(() => of([user])) });
    expect(collect(ok.searchUsers$)).toEqual([MembersApiActions.searchUsersSuccess({ users: [user] })]);

    TestBed.resetTestingModule();
    const bad = setup(of(MembersPageActions.searchUsers({ term: 'be' })), {
      searchUsers: vi.fn(() => throwError(() => new Error('x'))),
    });
    expect(collect(bad.searchUsers$)).toEqual([MembersApiActions.searchUsersFailure()]);
  });

  it('addMember y removeMember llaman al servicio y avisan del cambio', () => {
    const addMember = vi.fn(() => of(member));
    const add = setup(of(MembersPageActions.addMember({ projectId: 'p1', payload: { userId: 'u2' } })), { addMember });
    expect(collect(add.addMember$)).toEqual([MembersApiActions.changeMembersSuccess({ projectId: 'p1' })]);
    expect(addMember).toHaveBeenCalledWith('p1', { userId: 'u2' });

    TestBed.resetTestingModule();
    const removeMember = vi.fn(() => of(undefined));
    const remove = setup(of(MembersPageActions.removeMember({ projectId: 'p1', userId: 'u2' })), { removeMember });
    expect(collect(remove.removeMember$)).toEqual([MembersApiActions.changeMembersSuccess({ projectId: 'p1' })]);
    expect(removeMember).toHaveBeenCalledWith('p1', 'u2');
  });

  it('un fallo al vincular emite el mensaje del servidor', () => {
    const error = new HttpErrorResponse({ status: 409, error: { message: 'User is already a member' } });
    const effects = setup(of(MembersPageActions.addMember({ projectId: 'p1', payload: { userId: 'u2' } })), {
      addMember: vi.fn(() => throwError(() => error)),
    });

    const out = collect(effects.addMember$);

    expect(out[0].type).toBe(MembersApiActions.changeMembersFailure.type);
  });

  it('tras un cambio exitoso recarga la lista de miembros', () => {
    const effects = setup(of(MembersApiActions.changeMembersSuccess({ projectId: 'p1' })), {});

    expect(collect(effects.reloadAfterChange$)).toEqual([MembersPageActions.loadMembers({ projectId: 'p1' })]);
  });
});
