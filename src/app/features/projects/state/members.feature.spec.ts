import { describe, expect, it } from 'vitest';
import { ProjectMember, UserSearchItem } from '../../../core/models/project.model';
import { MembersApiActions, MembersPageActions } from './members.actions';
import { initialMembersState, membersFeature } from './members.feature';

describe('membersFeature', () => {
  const reduce = membersFeature.reducer;
  const member = (userId: string): ProjectMember => ({
    id: `m-${userId}`,
    projectId: 'p1',
    userId,
    role: 'MEMBER',
    joinedAt: '2026-12-02',
  });
  const found: UserSearchItem = {
    id: 'u9',
    username: 'ana',
    email: 'ana@t.local',
    firstName: 'Ana',
    paternalSurname: 'Torres',
  };

  it('cargar un proyecto distinto descarta los miembros del anterior', () => {
    const loaded = reduce(
      reduce(initialMembersState, MembersPageActions.loadMembers({ projectId: 'p1' })),
      MembersApiActions.loadMembersSuccess({ projectId: 'p1', projectName: 'Uno', members: [member('a')] })
    );

    const other = reduce(loaded, MembersPageActions.loadMembers({ projectId: 'p2' }));

    expect(loaded.members).toHaveLength(1);
    expect(other).toEqual({ ...initialMembersState, projectId: 'p2' });
  });

  it('recargar el mismo proyecto conserva lo mostrado mientras llega la respuesta', () => {
    const loaded = reduce(
      reduce(initialMembersState, MembersPageActions.loadMembers({ projectId: 'p1' })),
      MembersApiActions.loadMembersSuccess({ projectId: 'p1', projectName: 'Uno', members: [member('a')] })
    );

    expect(reduce(loaded, MembersPageActions.loadMembers({ projectId: 'p1' }))).toBe(loaded);
  });

  it('ignora la respuesta de un proyecto que ya no es el actual (llegó tarde)', () => {
    const current = reduce(initialMembersState, MembersPageActions.loadMembers({ projectId: 'p2' }));

    const state = reduce(
      current,
      MembersApiActions.loadMembersSuccess({ projectId: 'p1', projectName: 'Viejo', members: [member('a')] })
    );

    expect(state.members).toEqual([]);
    expect(state.projectName).toBeNull();
  });

  it('guarda y limpia los resultados de búsqueda', () => {
    const withResults = reduce(initialMembersState, MembersApiActions.searchUsersSuccess({ users: [found] }));

    expect(withResults.searchResults).toEqual([found]);
    expect(reduce(withResults, MembersPageActions.clearSearch()).searchResults).toEqual([]);
    expect(reduce(withResults, MembersApiActions.searchUsersFailure()).searchResults).toEqual([]);
  });

  it('vincular o quitar marca el envío y un fallo lo libera con el mensaje', () => {
    const sending = reduce(
      initialMembersState,
      MembersPageActions.addMember({ projectId: 'p1', payload: { userId: 'u9' } })
    );
    const failed = reduce(sending, MembersApiActions.changeMembersFailure({ error: 'Ya es miembro' }));
    const done = reduce(sending, MembersApiActions.changeMembersSuccess({ projectId: 'p1' }));

    expect(sending.isSubmitting).toBe(true);
    expect(failed).toMatchObject({ isSubmitting: false, error: 'Ya es miembro' });
    expect(done.isSubmitting).toBe(false);
    expect(reduce(failed, MembersPageActions.dismissError()).error).toBeNull();
  });
});
