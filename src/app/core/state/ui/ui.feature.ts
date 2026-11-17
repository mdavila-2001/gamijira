import { createFeature, createReducer, on } from '@ngrx/store';
import { ProjectsViewMode, ThemeMode, UiActions } from './ui.actions';

export interface UiState {
  sidebarCollapsed: boolean;
  mobileSidebarOpen: boolean;
  theme: ThemeMode;
  projectsViewMode: ProjectsViewMode;
}

export const initialUiState: UiState = {
  sidebarCollapsed: false,
  mobileSidebarOpen: false,
  theme: 'dark',
  projectsViewMode: 'list',
};

export const uiFeature = createFeature({
  name: 'ui',
  reducer: createReducer(
    initialUiState,
    on(UiActions.preferencesHydrated, (state, { prefs }) => ({
      ...state,
      sidebarCollapsed: prefs.sidebarCollapsed ?? state.sidebarCollapsed,
      theme: prefs.theme ?? state.theme,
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
    on(UiActions.toggleTheme, (state) => ({
      ...state,
      theme: state.theme === 'dark' ? ('light' as const) : ('dark' as const),
    })),
    on(UiActions.setTheme, (state, { theme }) => ({
      ...state,
      theme,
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
  selectTheme,
  selectProjectsViewMode,
} = uiFeature;
