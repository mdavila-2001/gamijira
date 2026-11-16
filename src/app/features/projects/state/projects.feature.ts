import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { ProjectsApiActions, ProjectsPageActions } from './projects.actions';
import { initialProjectsState, projectAdapter } from './projects.state';

export const projectsFeature = createFeature({
  name: 'projects',
  reducer: createReducer(
    initialProjectsState,
    on(ProjectsPageActions.enter, (state) => ({
      ...state,
      isLoading: true,
      error: null,
    })),
    on(ProjectsApiActions.loadProjectsSuccess, (state, { projects }) =>
      projectAdapter.setAll(projects, {
        ...state,
        isLoading: false,
        error: null,
      })
    ),
    on(ProjectsApiActions.loadProjectsFailure, (state, { error }) => ({
      ...state,
      isLoading: false,
      error,
    })),
    on(ProjectsPageActions.createProject, (state) => ({
      ...state,
      isSubmitting: true,
      error: null,
    })),
    on(ProjectsApiActions.createProjectSuccess, (state, { project }) =>
      projectAdapter.addOne(project, {
        ...state,
        isSubmitting: false,
        error: null,
      })
    ),
    on(ProjectsApiActions.createProjectFailure, (state, { error }) => ({
      ...state,
      isSubmitting: false,
      error,
    })),
    on(ProjectsPageActions.updateProject, ProjectsPageActions.archiveProject, (state) => ({
      ...state,
      isSubmitting: true,
      error: null,
    })),
    on(ProjectsApiActions.updateProjectSuccess, (state, { project }) =>
      projectAdapter.updateOne(
        {
          id: project.id,
          changes: {
            name: project.name,
            description: project.description,
            isArchived: project.isArchived,
          },
        },
        { ...state, isSubmitting: false, error: null }
      )
    ),
    on(ProjectsApiActions.archiveProjectSuccess, (state, { projectId }) =>
      projectAdapter.removeOne(projectId, { ...state, isSubmitting: false, error: null })
    ),
    on(
      ProjectsApiActions.updateProjectFailure,
      ProjectsApiActions.archiveProjectFailure,
      (state, { error }) => ({ ...state, isSubmitting: false, error })
    ),
    on(ProjectsPageActions.selectProject, (state, { projectId }) => ({
      ...state,
      selectedProjectId: projectId,
    })),
    on(ProjectsPageActions.dismissError, (state) => ({
      ...state,
      error: null,
    }))
  ),
  extraSelectors: ({ selectProjectsState, selectSelectedProjectId }) => {
    const { selectAll, selectEntities, selectIds, selectTotal } =
      projectAdapter.getSelectors(selectProjectsState);

    const selectActiveProject = createSelector(
      selectEntities,
      selectSelectedProjectId,
      (entities, selectedId) => (selectedId ? entities[selectedId] ?? null : null)
    );

    const selectOwnedProjects = createSelector(selectAll, (projects) =>
      projects.filter((p) => p.myRole === 'OWNER')
    );

    const selectCollaboratingProjects = createSelector(selectAll, (projects) =>
      projects.filter((p) => p.myRole !== 'OWNER')
    );

    return {
      selectAll,
      selectEntities,
      selectIds,
      selectTotal,
      selectActiveProject,
      selectOwnedProjects,
      selectCollaboratingProjects,
    };
  },
});

export const {
  name: projectsFeatureKey,
  reducer: projectsReducer,
  selectProjectsState,
  selectSelectedProjectId,
  selectIsLoading,
  selectIsSubmitting,
  selectError,
  selectAll: selectAllProjects,
  selectEntities: selectProjectEntities,
  selectIds: selectProjectIds,
  selectTotal: selectProjectsTotal,
  selectActiveProject,
  selectOwnedProjects,
  selectCollaboratingProjects,
} = projectsFeature;

