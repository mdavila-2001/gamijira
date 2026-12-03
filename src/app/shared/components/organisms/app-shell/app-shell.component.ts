import { AsyncPipe, CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';
import { UiActions } from '../../../../core/state/ui/ui.actions';
import {
  selectMobileSidebarOpen,
  selectSidebarCollapsed,
} from '../../../../core/state/ui/ui.feature';
import { AuthActions } from '../../../../features/auth/state/auth.actions';
import { selectXpView } from '../../../../core/state/gamification/gamification.selectors';
import { selectCurrentAvatarLoadout } from '../../../../features/avatar/state/avatar.selectors';
import { selectActiveFocusId, selectCompanionMessage, selectCompanionMood } from '../../../../features/companion/state/companion.feature';
import { FocusPageActions } from '../../../../features/focus/state/focus.actions';
import { selectEquippedTitle } from '../../../../features/shop/state/shop.feature';
import { selectCoinBalance } from '../../../../features/economy/state/economy.feature';
import { selectUser } from '../../../../features/auth/state/auth.feature';
import { selectAllProjects } from '../../../../features/projects/state/projects.feature';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, AsyncPipe, RouterOutlet, SidebarComponent],
  template: `
    <div class="app-shell">
      <app-sidebar
        [user]="user$ | async"
        [projects]="(projects$ | async) ?? []"
        [collapsed]="(collapsed$ | async) ?? false"
        [mobileOpen]="(mobileOpen$ | async) ?? false"
        [xp]="xpView$ | async"
        [equippedTitle]="equippedTitle$ | async"
        [avatar]="avatar$ | async"
        [companionMood]="(companionMood$ | async) ?? 'CALM'"
        [companionMessage]="(companionMessage$ | async) ?? ''"
        [activeFocusId]="activeFocusId$ | async"
        (startFocus)="onStartFocus()"
        [coinBalance]="(coinBalance$ | async) ?? 0"
        (toggleCollapse)="onToggleCollapse()"
        (closeMobile)="onCloseMobile()"
        (logout)="onLogout()"
      />
      <div class="shell-main">
        <router-outlet />
      </div>
    </div>
  `,
  styles: [
    `
      .app-shell {
        display: flex;
        min-height: 100vh;
        width: 100%;
        background-color: var(--bg-app);
        color: var(--text-primary);
      }
      .shell-main {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        min-height: 100vh;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppShellComponent implements OnInit {
  private readonly store = inject(Store);

  readonly user$ = this.store.select(selectUser);
  readonly projects$ = this.store.select(selectAllProjects);
  readonly collapsed$ = this.store.select(selectSidebarCollapsed);
  readonly mobileOpen$ = this.store.select(selectMobileSidebarOpen);
  readonly companionMood$ = this.store.select(selectCompanionMood);
  readonly companionMessage$ = this.store.select(selectCompanionMessage);
  readonly activeFocusId$ = this.store.select(selectActiveFocusId);
  readonly avatar$ = this.store.select(selectCurrentAvatarLoadout);
  readonly equippedTitle$ = this.store.select(selectEquippedTitle);
  readonly xpView$ = this.store.select(selectXpView);
  readonly coinBalance$ = this.store.select(selectCoinBalance);

  ngOnInit(): void {
    this.store.dispatch(UiActions.initPreferences());
  }

  onToggleCollapse(): void {
    this.store.dispatch(UiActions.toggleSidebar());
  }

  onCloseMobile(): void {
    this.store.dispatch(UiActions.closeMobileSidebar());
  }

  onStartFocus(): void {
    this.store.dispatch(FocusPageActions.start({ minutes: 25 }));
  }

  onLogout(): void {
    this.store.dispatch(AuthActions.logout());
  }
}
