import { createFeature, createReducer, on } from '@ngrx/store';
import { ProjectMember, UserSearchItem } from '../../../core/models/project.model';
import { MembersApiActions, MembersPageActions } from './members.actions';

export interface MembersState {
  /** Proyecto al que pertenecen los miembros cargados. */
  projectId: string | null;
  projectName: string | null;
  members: ProjectMember[];
  searchResults: UserSearchItem[];
  isSubmitting: boolean;
  error: string | null;
}

export const initialMembersState: MembersState = {
  projectId: null,
  projectName: null,
  members: [],
  searchResults: [],
  isSubmitting: false,
  error: null,
};

export const membersFeature = createFeature({
  name: 'projectMembers',
  reducer: createReducer(
    initialMembersState,
    // Al entrar a otro proyecto se descartan los miembros del anterior para no mostrarlos mezclados.
    on(MembersPageActions.loadMembers, (state, { projectId }) =>
      state.projectId === projectId
        ? state
        : { ...initialMembersState, projectId }
    ),
    on(MembersApiActions.loadMembersSuccess, (state, { projectId, projectName, members }) =>
      state.projectId === projectId ? { ...state, projectName, members } : state
    ),
    on(MembersApiActions.loadMembersFailure, (state, { error }) => ({ ...state, error })),
    on(MembersApiActions.searchUsersSuccess, (state, { users }) => ({
      ...state,
      searchResults: users,
    })),
    on(
      MembersPageActions.clearSearch,
      MembersApiActions.searchUsersFailure,
      (state) => ({ ...state, searchResults: [] })
    ),
    on(MembersPageActions.addMember, MembersPageActions.removeMember, (state) => ({
      ...state,
      isSubmitting: true,
      error: null,
    })),
    on(MembersApiActions.changeMembersSuccess, (state) => ({ ...state, isSubmitting: false })),
    on(MembersApiActions.changeMembersFailure, (state, { error }) => ({
      ...state,
      isSubmitting: false,
      error,
    })),
    on(MembersPageActions.dismissError, (state) => ({ ...state, error: null }))
  ),
});

export const {
  selectMembers: selectProjectMembers,
  selectProjectName: selectMembersProjectName,
  selectSearchResults: selectUserSearchResults,
  selectIsSubmitting: selectMembersSubmitting,
  selectError: selectMembersError,
} = membersFeature;
