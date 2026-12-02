import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { map, tap, withLatestFrom } from 'rxjs/operators';
import { UiActions, UiPreferences } from './ui.actions';
import { uiFeature } from './ui.feature';

export const UI_STORAGE_KEY = 'gamijira_ui_prefs';

@Injectable()
export class UiEffects {
  private readonly actions$ = inject(Actions);
  private readonly store = inject(Store);

  initPreferences$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UiActions.initPreferences),
      map(() => {
        try {
          const raw = localStorage.getItem(UI_STORAGE_KEY);
          if (!raw) return UiActions.preferencesHydrated({ prefs: {} });
          const parsed = JSON.parse(raw) as Partial<UiPreferences>;
          return UiActions.preferencesHydrated({
            prefs: {
              sidebarCollapsed:
                typeof parsed.sidebarCollapsed === 'boolean' ? parsed.sidebarCollapsed : undefined,
              projectsViewMode:
                parsed.projectsViewMode === 'grid' || parsed.projectsViewMode === 'list'
                  ? parsed.projectsViewMode
                  : undefined,
            },
          });
        } catch {
          return UiActions.preferencesHydrated({ prefs: {} });
        }
      })
    )
  );

  syncPreferences$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          UiActions.preferencesHydrated,
          UiActions.toggleSidebar,
          UiActions.setSidebarCollapsed,
          UiActions.setProjectsViewMode
        ),
        withLatestFrom(this.store.select(uiFeature.selectUiState)),
        tap(([, state]) => {
          try {
            const prefs: UiPreferences = {
              sidebarCollapsed: state.sidebarCollapsed,
              projectsViewMode: state.projectsViewMode,
            };
            localStorage.setItem(UI_STORAGE_KEY, JSON.stringify(prefs));
          } catch {
          }
        })
      ),
    { dispatch: false }
  );
}
