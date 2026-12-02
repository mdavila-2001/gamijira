import { createFeature, createReducer, on } from '@ngrx/store';
import { ProjectsViewMode, UiActions } from './ui.actions';

export interface UiState {
  sidebarCollapsed: boolean;
  mobileSidebarOpen: boolean;
  projectsViewMode: ProjectsViewMode;
}

export const initialUiState: UiState = {
  sidebarCollapsed: false,
  mobileSidebarOpen: false,
  projectsViewMode: 'list',
};

export const uiFeature = createFeature({
  name: 'ui',
  reducer: createReducer(
    initialUiState,
    on(UiActions.preferencesHydrated, (state, { prefs }) => ({
      ...state,
      sidebarCollapsed: prefs.sidebarCollapsed ?? state.sidebarCollapsed,
      projectsViewMode: prefs.projectsViewMode ?? state.projectsViewMode,
    })),
    on(UiActions.toggleSidebar, (state) => ({
      ...state,
      sidebarCollapsed: !state.sidebarCollapsed,
    })),
    on(UiActions.setSidebarCollapsed, (state, { collapsed }) => ({
      ...state,
      sidebarCollapsed: collapsed,
    })),
    on(UiActions.toggleMobileSidebar, (state) => ({
      ...state,
      mobileSidebarOpen: !state.mobileSidebarOpen,
    })),
    on(UiActions.closeMobileSidebar, (state) => ({
      ...state,
      mobileSidebarOpen: false,
    })),
    on(UiActions.setProjectsViewMode, (state, { mode }) => ({
      ...state,
      projectsViewMode: mode,
    }))
  ),
});

export const {
  selectSidebarCollapsed,
  selectMobileSidebarOpen,
  selectProjectsViewMode,
} = uiFeature;
