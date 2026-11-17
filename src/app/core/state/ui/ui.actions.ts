import { createActionGroup, emptyProps, props } from '@ngrx/store';

export type ThemeMode = 'dark' | 'light';
export type ProjectsViewMode = 'list' | 'grid';

export interface UiPreferences {
  sidebarCollapsed: boolean;
  theme: ThemeMode;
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
    'Toggle Theme': emptyProps(),
    'Set Theme': props<{ theme: ThemeMode }>(),
    'Set Projects View Mode': props<{ mode: ProjectsViewMode }>(),
  },
});
