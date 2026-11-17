import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';
import { AlertComponent } from '../../../../shared/components/molecules/alert/alert.component';
import { PageHeaderComponent } from '../../../../shared/components/molecules/page-header/page-header.component';
import { AuthActions } from '../../../auth/state/auth.actions';
import { selectUser } from '../../../auth/state/auth.feature';
import { AdminPageActions } from '../../state/admin.actions';
import {
  selectAdminError,
  selectAdminIsLoading,
  selectAdminMessage,
} from '../../state/admin.feature';

export type AdminTab = 'stats' | 'users' | 'activities' | 'rules';

@Component({
  selector: 'app-admin-page',
  standalone: true,
  imports: [AsyncPipe, RouterOutlet, PageHeaderComponent, AlertComponent],
  template: `
    <div class="admin-shell">
      <app-page-header
        title="Administración"
        subtitle="Métricas globales, usuarios, actividades y reglas de gamificación"
      />

      <main class="view-body">
        @if (error$ | async; as error) {
          <app-alert variant="error" [dismissible]="true" (dismiss)="dismiss()">
            {{ error }}
          </app-alert>
        }

        @if (message$ | async; as message) {
          <div class="admin-toast-wrap">
            <app-alert variant="success" [dismissible]="true" (dismiss)="dismiss()">
              <span data-testid="admin-message">{{ message }}</span>
            </app-alert>
          </div>
        }

        @if (isLoading$ | async) {
          <p class="loading">Cargando datos de administración...</p>
        }

        <router-outlet />
      </main>
    </div>
  `,
  styleUrl: './admin-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPageComponent implements OnInit {
  private readonly store = inject(Store);

  readonly user$ = this.store.select(selectUser);
  readonly error$ = this.store.select(selectAdminError);
  readonly message$ = this.store.select(selectAdminMessage);
  readonly isLoading$ = this.store.select(selectAdminIsLoading);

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
