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
    <input
      class="search"
      type="search"
      placeholder="Buscar por nombre, usuario o correo..."
      data-testid="admin-user-search"
      (input)="onSearch($any($event.target).value)"
    />

    <div class="list">
      @for (u of users$ | async; track u.id) {
        <div class="row" data-testid="admin-user-row">
          <div class="who">
            <strong>{{ u.firstName }} {{ u.paternalSurname }}</strong>
            <small>{{ '@' + u.username }} · {{ u.email }}</small>
          </div>
          <div class="stats" data-testid="admin-user-stats">
            Nivel {{ u.currentLevel }} · {{ u.totalXp }} XP · racha {{ u.currentStreak }}
          </div>
          <app-badge [variant]="u.systemRole === 'SUPER_ADMIN' ? 'indigo' : 'slate'" size="sm">
            {{ u.systemRole === 'SUPER_ADMIN' ? 'Admin' : 'Usuario' }}
          </app-badge>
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
              Puntos (+ suma, − resta)
              <input
                type="number"
                step="1"
                data-testid="adjust-delta"
                [value]="delta()"
                (input)="delta.set($any($event.target).value)"
              />
            </label>
            <label class="grow">
              Motivo
              <input
                type="text"
                maxlength="200"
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
  `,
  styles: [
    `
      :host { display: block; }
      .search { width: 100%; box-sizing: border-box; margin-bottom: 1rem; padding: 0.6rem 0.8rem; background: #0f172a; color: #f8fafc; border: 1px solid #334155; border-radius: 8px; }
      .list { display: flex; flex-direction: column; gap: 0.5rem; }
      .row { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 2fr) auto auto; align-items: center; gap: 1rem; padding: 0.75rem 1rem; background: #1e293b; border: 1px solid #334155; border-radius: 10px; }
      .who { display: flex; flex-direction: column; min-width: 0; }
      .who small, .stats { color: #94a3b8; font-size: 0.8rem; }
      .actions { display: flex; gap: 0.5rem; }
      .btn { background: transparent; color: #cbd5e1; border: 1px solid #334155; border-radius: 6px; padding: 0.35rem 0.75rem; font-size: 0.8rem; cursor: pointer; }
      .btn:hover:not(:disabled) { background: #334155; }
      .btn:disabled { opacity: 0.5; cursor: not-allowed; }
      .btn.primary { background: #6366f1; border-color: #6366f1; color: #fff; }
      .adjust { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 0.75rem; padding: 0.75rem 1rem; background: #0f172a; border: 1px dashed #475569; border-radius: 10px; }
      .adjust label { display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.75rem; color: #94a3b8; }
      .adjust .grow { flex: 1; min-width: 200px; }
      .adjust input { padding: 0.45rem 0.6rem; background: #1e293b; color: #f8fafc; border: 1px solid #334155; border-radius: 6px; }
      .empty { color: #94a3b8; }
      @media (max-width: 720px) { .row { grid-template-columns: 1fr; } }
    `,
  ],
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
