import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { AdminUser } from '../../../../core/models/admin.model';
import { BadgeComponent } from '../../../../shared/components/atoms/badge/badge.component';
import { selectUser } from '../../../auth/state/auth.feature';
import { AdminPageActions } from '../../state/admin.actions';
import { selectAdminIsSaving, selectUsers } from '../../state/admin.feature';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [AsyncPipe, BadgeComponent],
  template: `
    <div class="users-toolbar">
      <input
        class="ui-input search"
        type="search"
        placeholder="Buscar por nombre, usuario o correo..."
        data-testid="admin-user-search"
        (input)="onSearch($any($event.target).value)"
      />
    </div>

    <div class="dense-table-wrap">
      <div class="users-table-head" aria-hidden="true">
        <span>Usuario</span>
        <span>Correo</span>
        <span>Rol</span>
        <span>Progreso (Nivel · XP · Racha)</span>
        <span class="col-right">Acciones</span>
      </div>

      <div class="list">
        @for (u of users$ | async; track u.id) {
          <div class="row" data-testid="admin-user-row">
            <div class="who">
              <strong class="user-name truncate">{{ u.firstName }} {{ u.paternalSurname }}</strong>
              <span class="user-handle">&#64;{{ u.username }}</span>
            </div>

            <div class="user-email truncate">{{ u.email }}</div>

            <div class="user-role">
              <app-badge [variant]="u.systemRole === 'SUPER_ADMIN' ? 'indigo' : 'slate'" size="sm">
                {{ u.systemRole === 'SUPER_ADMIN' ? 'Admin' : 'Usuario' }}
              </app-badge>
            </div>

            <div class="stats num" data-testid="admin-user-stats">
              Nivel {{ u.currentLevel }} · <span class="xp-val">{{ u.totalXp }} XP</span> · racha {{ u.currentStreak }}d
            </div>

            <div class="actions">
              <button type="button" class="btn" data-testid="adjust-xp-open" (click)="openAdjust(u.id)">
                Ajustar XP
              </button>
              @if (u.id !== (me$ | async)?.id) {
                <button type="button" class="btn" data-testid="toggle-role" (click)="toggleRole(u)">
                  {{ u.systemRole === 'SUPER_ADMIN' ? 'Quitar admin' : 'Hacer admin' }}
                </button>
              }
            </div>
          </div>

          @if (adjustingId() === u.id) {
            <div class="adjust" data-testid="adjust-form">
              <label>
                <span>Puntos (+ suma, − resta)</span>
                <input
                  type="number"
                  step="1"
                  class="ui-input num"
                  data-testid="adjust-delta"
                  [value]="delta()"
                  (input)="delta.set($any($event.target).value)"
                />
              </label>
              <label class="grow">
                <span>Motivo de auditoría</span>
                <input
                  type="text"
                  maxlength="200"
                  class="ui-input"
                  placeholder="Ej. Bono por entrega destacada"
                  data-testid="adjust-reason"
                  [value]="reason()"
                  (input)="reason.set($any($event.target).value)"
                />
              </label>
              <button
                type="button"
                class="btn primary"
                data-testid="adjust-apply"
                [disabled]="!canApply() || (saving$ | async)"
                (click)="apply(u.id)"
              >
                Aplicar
              </button>
              <button type="button" class="btn" (click)="closeAdjust()">Cancelar</button>
            </div>
          }
        } @empty {
          <p class="empty">No se encontraron usuarios.</p>
        }
      </div>
    </div>
  `,
  styleUrl: './admin-users.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminUsersComponent {
  private readonly store = inject(Store);

  readonly users$ = this.store.select(selectUsers);
  readonly me$ = this.store.select(selectUser);
  readonly saving$ = this.store.select(selectAdminIsSaving);

  readonly adjustingId = signal<string | null>(null);
  readonly delta = signal('');
  readonly reason = signal('');

  onSearch(search: string): void {
    this.store.dispatch(AdminPageActions.searchUsers({ search }));
  }

  openAdjust(userId: string): void {
    this.adjustingId.set(userId);
    this.delta.set('');
    this.reason.set('');
  }

  closeAdjust(): void {
    this.adjustingId.set(null);
  }

  canApply(): boolean {
    const delta = Number(this.delta());
    return (
      this.delta().trim() !== '' &&
      Number.isInteger(delta) &&
      delta !== 0 &&
      Math.abs(delta) <= 10000 &&
      this.reason().trim().length >= 3
    );
  }

  apply(userId: string): void {
    if (!this.canApply()) return;
    this.store.dispatch(
      AdminPageActions.adjustXp({
        userId,
        delta: Number(this.delta()),
        reason: this.reason().trim(),
      })
    );
    this.closeAdjust();
  }

  toggleRole(user: AdminUser): void {
    const makeAdmin = user.systemRole !== 'SUPER_ADMIN';
    const question = makeAdmin
      ? `¿Dar rol de administrador a ${user.username}?`
      : `¿Quitar el rol de administrador a ${user.username}?`;
    if (!window.confirm(question)) return;
    this.store.dispatch(
      AdminPageActions.setRole({
        userId: user.id,
        systemRole: makeAdmin ? 'SUPER_ADMIN' : 'USER',
      })
    );
  }
}
