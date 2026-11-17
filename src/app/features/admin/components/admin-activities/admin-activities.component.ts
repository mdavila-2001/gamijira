import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { AdminActivity } from '../../../../core/models/admin.model';
import { BadgeComponent } from '../../../../shared/components/atoms/badge/badge.component';
import { AdminPageActions } from '../../state/admin.actions';
import { selectActivities, selectAdminIsSaving } from '../../state/admin.feature';

const MIN_XP = 10;
const MAX_XP = 500;

@Component({
  selector: 'app-admin-activities',
  standalone: true,
  imports: [AsyncPipe, BadgeComponent],
  template: `
    <div class="activities-toolbar">
      <input
        class="ui-input search"
        type="search"
        placeholder="Buscar por actividad o proyecto..."
        data-testid="admin-activity-search"
        (input)="onSearch($any($event.target).value)"
      />
      <span class="hint">
        El XP base se aplica a las próximas completaciones; el historial ganado no se altera.
      </span>
    </div>

    <div class="dense-table-wrap">
      <div class="activities-table-head" aria-hidden="true">
        <span>Actividad</span>
        <span>Proyecto</span>
        <span>Tipo</span>
        <span class="col-right">XP Base</span>
        <span class="col-right">Acción</span>
      </div>

      <div class="list">
        @for (a of activities$ | async; track a.activityId) {
          <div class="row" data-testid="admin-activity-row">
            <div class="col-title truncate">
              <strong>{{ a.title }}</strong>
            </div>

            <div class="col-project truncate">{{ a.projectName }}</div>

            <div class="col-type">
              <app-badge variant="slate" size="sm">
                {{ a.activityType === 'ONCE' ? 'Única' : 'Recurrente' }}
              </app-badge>
            </div>

            <div class="xp">
              <input
                type="number"
                step="10"
                class="ui-input xp-input num"
                [attr.min]="min"
                [attr.max]="max"
                data-testid="activity-xp-input"
                [value]="draft(a)"
                (input)="setDraft(a.activityId, $any($event.target).value)"
                aria-label="XP de la actividad"
              />
            </div>

            <div class="col-save">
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
          </div>
        } @empty {
          <p class="empty">No se encontraron actividades.</p>
        }
      </div>
    </div>
  `,
  styleUrl: './admin-activities.component.css',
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
