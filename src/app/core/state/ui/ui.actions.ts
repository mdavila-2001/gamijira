import { createActionGroup, emptyProps, props } from '@ngrx/store';

export type ProjectsViewMode = 'list' | 'grid';

export interface UiPreferences {
  sidebarCollapsed: boolean;
  projectsViewMode: ProjectsViewMode;
}

export const UiActions = createActionGroup({
  source: 'UI',
  events: {
    'Init Preferences': emptyProps(),
    'Preferences Hydrated': props<{ prefs: Partial<UiPreferences> }>(),
    'Toggle Sidebar': emptyProps(),
    'Set Sidebar Collapsed': props<{ collapsed: boolean }>(),
    'Toggle Mobile Sidebar': emptyProps(),
    'Close Mobile Sidebar': emptyProps(),
    'Set Projects View Mode': props<{ mode: ProjectsViewMode }>(),
  },
});
