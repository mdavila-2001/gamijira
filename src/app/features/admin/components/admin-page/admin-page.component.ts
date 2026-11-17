import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { AlertComponent } from '../../../../shared/components/molecules/alert/alert.component';
import { NavbarComponent } from '../../../../shared/components/organisms/navbar/navbar.component';
import { AuthActions } from '../../../auth/state/auth.actions';
import { selectUser } from '../../../auth/state/auth.feature';
import { AdminPageActions } from '../../state/admin.actions';
import { selectAdminError, selectAdminIsLoading, selectAdminMessage } from '../../state/admin.feature';
import { AdminActivitiesComponent } from '../admin-activities/admin-activities.component';
import { AdminRulesComponent } from '../admin-rules/admin-rules.component';
import { AdminStatsComponent } from '../admin-stats/admin-stats.component';
import { AdminUsersComponent } from '../admin-users/admin-users.component';

export type AdminTab = 'stats' | 'users' | 'activities' | 'rules';

@Component({
  selector: 'app-admin-page',
  standalone: true,
  imports: [
    AsyncPipe,
    NavbarComponent,
    AlertComponent,
    AdminStatsComponent,
    AdminUsersComponent,
    AdminActivitiesComponent,
    AdminRulesComponent,
  ],
  template: `
    <app-navbar [user]="user$ | async" activeTab="admin" (logout)="logout()" />

    <main class="container">
      <header class="header">
        <h1>Administración y Estadísticas</h1>
        <p>Panel de métricas globales, gestión de usuarios, actividades y reglas de gamificación.</p>
      </header>

      @if (error$ | async; as error) {
        <app-alert variant="error" [dismissible]="true" (dismiss)="dismiss()">{{ error }}</app-alert>
      }
      @if (message$ | async; as message) {
        <app-alert variant="success" [dismissible]="true" (dismiss)="dismiss()">
          <span data-testid="admin-message">{{ message }}</span>
        </app-alert>
      }

      <nav class="tabs" role="tablist">
        <button type="button" class="tab" data-testid="admin-tab-stats" [class.active]="tab() === 'stats'" (click)="tab.set('stats')">Estadísticas</button>
        <button type="button" class="tab" data-testid="admin-tab-users" [class.active]="tab() === 'users'" (click)="tab.set('users')">Usuarios</button>
        <button type="button" class="tab" data-testid="admin-tab-activities" [class.active]="tab() === 'activities'" (click)="tab.set('activities')">Actividades</button>
        <button type="button" class="tab" data-testid="admin-tab-rules" [class.active]="tab() === 'rules'" (click)="tab.set('rules')">Reglas</button>
      </nav>

      @if (isLoading$ | async) {
        <p class="loading">Cargando...</p>
      }

      @switch (tab()) {
        @case ('stats') { <app-admin-stats /> }
        @case ('users') { <app-admin-users /> }
        @case ('activities') { <app-admin-activities /> }
        @case ('rules') { <app-admin-rules /> }
      }
    </main>
  `,
  styles: [
    `
      :host { display: block; min-height: 100vh; background: #0f172a; color: #f8fafc; }
      .container { max-width: 1100px; margin: 0 auto; padding: 2rem 1.5rem; box-sizing: border-box; display: flex; flex-direction: column; gap: 1rem; }
      .header h1 { margin: 0 0 0.25rem; font-size: 1.75rem; }
      .header p { margin: 0; color: #94a3b8; font-size: 0.9rem; }
      .tabs { display: flex; gap: 0.5rem; border-bottom: 1px solid #334155; }
      .tab { background: transparent; color: #94a3b8; border: 0; border-bottom: 2px solid transparent; padding: 0.6rem 1rem; cursor: pointer; font-size: 0.9rem; }
      .tab.active { color: #f8fafc; border-bottom-color: #6366f1; }
      .loading { color: #94a3b8; }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPageComponent implements OnInit {
  private readonly store = inject(Store);

  readonly user$ = this.store.select(selectUser);
  readonly error$ = this.store.select(selectAdminError);
  readonly message$ = this.store.select(selectAdminMessage);
  readonly isLoading$ = this.store.select(selectAdminIsLoading);
  readonly tab = signal<AdminTab>('stats');

  ngOnInit(): void {
    this.store.dispatch(AdminPageActions.enter());
  }

  dismiss(): void {
    this.store.dispatch(AdminPageActions.dismissFeedback());
  }

  logout(): void {
    this.store.dispatch(AuthActions.logout());
  }
}
