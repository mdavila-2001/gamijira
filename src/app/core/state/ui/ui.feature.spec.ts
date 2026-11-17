import { describe, expect, it } from 'vitest';
import { UiActions } from './ui.actions';
import { initialUiState, uiFeature } from './ui.feature';

describe('uiFeature reducer', () => {
  it('toggles sidebarCollapsed', () => {
    const next = uiFeature.reducer(initialUiState, UiActions.toggleSidebar());
    expect(next.sidebarCollapsed).toBe(true);
  });

  it('toggles theme between dark and light', () => {
    const light = uiFeature.reducer(initialUiState, UiActions.toggleTheme());
    expect(light.theme).toBe('light');
    const dark = uiFeature.reducer(light, UiActions.toggleTheme());
    expect(dark.theme).toBe('dark');
  });

  it('updates projectsViewMode', () => {
    const grid = uiFeature.reducer(
      initialUiState,
      UiActions.setProjectsViewMode({ mode: 'grid' })
    );
    expect(grid.projectsViewMode).toBe('grid');
  });
});
