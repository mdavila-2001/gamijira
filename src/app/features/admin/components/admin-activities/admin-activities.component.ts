import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { AdminActivity } from '../../../../core/models/admin.model';
import { AdminPageActions } from '../../state/admin.actions';
import { selectActivities, selectAdminIsSaving } from '../../state/admin.feature';

const MIN_XP = 10;
const MAX_XP = 500;

@Component({
  selector: 'app-admin-activities',
  standalone: true,
  imports: [AsyncPipe],
  template: `
    <input
      class="search"
      type="search"
      placeholder="Buscar por actividad o proyecto..."
      data-testid="admin-activity-search"
      (input)="onSearch($any($event.target).value)"
    />
    <p class="hint">
      El XP base se aplica a las próximas veces que se complete la actividad; lo ya ganado no cambia.
    </p>

    <div class="list">
      @for (a of activities$ | async; track a.activityId) {
        <div class="row" data-testid="admin-activity-row">
          <div class="who">
            <strong>{{ a.title }}</strong>
            <small>{{ a.projectName }} · {{ a.activityType === 'ONCE' ? 'Única' : 'Recurrente' }}</small>
          </div>
          <label class="xp">
            XP
            <input
              type="number"
              step="10"
              [attr.min]="min"
              [attr.max]="max"
              data-testid="activity-xp-input"
              [value]="draft(a)"
              (input)="setDraft(a.activityId, $any($event.target).value)"
            />
          </label>
          <button
            type="button"
            class="btn primary"
            data-testid="activity-xp-save"
            [disabled]="!canSave(a) || (saving$ | async)"
            (click)="save(a)"
          >
            Guardar
          </button>
        </div>
      } @empty {
        <p class="empty">No se encontraron actividades.</p>
      }
    </div>
  `,
  styles: [
    `
      :host { display: block; }
      .search { width: 100%; box-sizing: border-box; padding: 0.6rem 0.8rem; background: #0f172a; color: #f8fafc; border: 1px solid #334155; border-radius: 8px; }
      .hint { margin: 0.5rem 0 1rem; font-size: 0.8rem; color: #94a3b8; }
      .list { display: flex; flex-direction: column; gap: 0.5rem; }
      .row { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; align-items: center; gap: 1rem; padding: 0.75rem 1rem; background: #1e293b; border: 1px solid #334155; border-radius: 10px; }
      .who { display: flex; flex-direction: column; min-width: 0; }
      .who small { color: #94a3b8; font-size: 0.8rem; }
      .xp { display: flex; align-items: center; gap: 0.5rem; font-size: 0.8rem; color: #94a3b8; }
      .xp input { width: 90px; padding: 0.4rem 0.5rem; background: #0f172a; color: #f8fafc; border: 1px solid #334155; border-radius: 6px; }
      .btn { background: transparent; color: #cbd5e1; border: 1px solid #334155; border-radius: 6px; padding: 0.35rem 0.75rem; font-size: 0.8rem; cursor: pointer; }
      .btn.primary { background: #6366f1; border-color: #6366f1; color: #fff; }
      .btn:disabled { opacity: 0.5; cursor: not-allowed; }
      .empty { color: #94a3b8; }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminActivitiesComponent {
  private readonly store = inject(Store);

  readonly activities$ = this.store.select(selectActivities);
  readonly saving$ = this.store.select(selectAdminIsSaving);

  readonly min = MIN_XP;
  readonly max = MAX_XP;
  private readonly drafts = signal<Record<string, string>>({});

  onSearch(search: string): void {
    this.store.dispatch(AdminPageActions.searchActivities({ search }));
  }

  draft(activity: AdminActivity): string {
    return this.drafts()[activity.activityId] ?? String(activity.xpReward);
  }

  setDraft(activityId: string, value: string): void {
    this.drafts.update((d) => ({ ...d, [activityId]: value }));
  }

  canSave(activity: AdminActivity): boolean {
    const value = Number(this.draft(activity));
    return (
      Number.isInteger(value) &&
      value >= MIN_XP &&
      value <= MAX_XP &&
      value !== activity.xpReward
    );
  }

  save(activity: AdminActivity): void {
    if (!this.canSave(activity)) return;
    this.store.dispatch(
      AdminPageActions.updateActivityXp({
        activityId: activity.activityId,
        xpReward: Number(this.draft(activity)),
      })
    );
    this.drafts.update(({ [activity.activityId]: _removed, ...rest }) => rest);
  }
}
