import { describe, expect, it } from 'vitest';
import { Project } from '../../../core/models/project.model';
import {
  ProjectsApiActions,
  ProjectsPageActions,
} from './projects.actions';
import {
  projectsFeature,
  selectActiveProject,
  selectCollaboratingProjects,
  selectOwnedProjects,
} from './projects.feature';
import { initialProjectsState } from './projects.state';

describe('Projects Feature Reducer & Selectors', () => {
  const project1: Project = {
    id: 'proj-1',
    name: 'Old Project',
    description: 'First',
    ownerId: 'user-1',
    myRole: 'OWNER',
    isArchived: false,
    membersCount: 2,
    createdAt: '2026-10-01T10:00:00.000Z',
  };

  const project2: Project = {
    id: 'proj-2',
    name: 'Medium Project',
    description: 'Second',
    ownerId: 'user-2',
    myRole: 'MEMBER',
    isArchived: false,
    membersCount: 5,
    createdAt: '2026-10-15T10:00:00.000Z',
  };

  const project3: Project = {
    id: 'proj-3',
    name: 'Newest Project',
    description: 'Third',
    ownerId: 'user-1',
    myRole: 'OWNER',
    isArchived: false,
    membersCount: 1,
    createdAt: '2026-11-01T10:00:00.000Z',
  };

  it('Given initial state, When enter is dispatched, Then isLoading is true and error is null', () => {
    const action = ProjectsPageActions.enter();
    const state = projectsFeature.reducer(initialProjectsState, action);

    expect(state.isLoading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('Given initial state, When loadProjectsSuccess is dispatched with 3 projects, Then entities are normalized, sorted by createdAt DESC, and isLoading is false', () => {
    const action = ProjectsApiActions.loadProjectsSuccess({
      projects: [project1, project2, project3],
    });
    const state = projectsFeature.reducer(initialProjectsState, action);

    expect(state.ids.length).toBe(3);
    // SortComparer orders by createdAt DESC: proj-3 (Nov 1) -> proj-2 (Oct 15) -> proj-1 (Oct 1)
    expect(state.ids).toEqual(['proj-3', 'proj-2', 'proj-1']);
    expect(state.entities['proj-1']).toEqual(project1);
    expect(state.entities['proj-2']).toEqual(project2);
    expect(state.entities['proj-3']).toEqual(project3);
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('Given loading state, When loadProjectsFailure is dispatched, Then isLoading is false and error is stored', () => {
    const loadingState = { ...initialProjectsState, isLoading: true };
    const action = ProjectsApiActions.loadProjectsFailure({
      error: 'Network connection lost',
    });
    const state = projectsFeature.reducer(loadingState, action);

    expect(state.isLoading).toBe(false);
    expect(state.error).toBe('Network connection lost');
  });

  it('Given state with existing projects, When createProjectSuccess is dispatched, Then new project is added to entities and isSubmitting is false', () => {
    const stateWithOne = projectsFeature.reducer(
      initialProjectsState,
      ProjectsApiActions.loadProjectsSuccess({ projects: [project1] })
    );

    const submittingState = projectsFeature.reducer(
      stateWithOne,
      ProjectsPageActions.createProject({ payload: { name: 'Brand New' } })
    );
    expect(submittingState.isSubmitting).toBe(true);

    const finalState = projectsFeature.reducer(
      submittingState,
      ProjectsApiActions.createProjectSuccess({ project: project3 })
    );

    expect(finalState.ids.length).toBe(2);
    expect(finalState.ids[0]).toBe('proj-3'); // newer
    expect(finalState.entities['proj-3']).toEqual(project3);
    expect(finalState.isSubmitting).toBe(false);
  });

  it('Given state, When selectProject is dispatched, Then selectedProjectId is updated', () => {
    const action = ProjectsPageActions.selectProject({ projectId: 'proj-2' });
    const state = projectsFeature.reducer(initialProjectsState, action);

    expect(state.selectedProjectId).toBe('proj-2');
  });

  it('Given normalized state, When selectors are invoked, Then they filter and map properly', () => {
    const populatedState = projectsFeature.reducer(
      initialProjectsState,
      ProjectsApiActions.loadProjectsSuccess({
        projects: [project1, project2, project3],
      })
    );
    const selectedState = projectsFeature.reducer(
      populatedState,
      ProjectsPageActions.selectProject({ projectId: 'proj-2' })
    );

    const rootState = { [projectsFeature.name]: selectedState };

    const owned = selectOwnedProjects(rootState);
    expect(owned.length).toBe(2);
    expect(owned.map((p) => p.id)).toEqual(['proj-3', 'proj-1']);

    const collaborating = selectCollaboratingProjects(rootState);
    expect(collaborating.length).toBe(1);
    expect(collaborating[0].id).toBe('proj-2');

    const active = selectActiveProject(rootState);
    expect(active).toEqual(project2);
  });
});

