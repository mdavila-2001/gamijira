import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { ActivityItem, LogStatus } from '../../../../core/models/activity.model';
import { AvatarComponent } from '../../../../shared/components/atoms/avatar/avatar.component';
import { IconComponent } from '../../../../shared/components/atoms/icon/icon.component';
import { displayedXp } from '../../utils/xp-display.util';

export interface KanbanMoveEvent {
  activity: ActivityItem;
  target: LogStatus;
}

export interface KanbanColumn {
  status: LogStatus;
  label: string;
}

export const KANBAN_COLUMNS: KanbanColumn[] = [
  { status: 'PENDING', label: 'Pendiente' },
  { status: 'IN_PROGRESS', label: 'En progreso' },
  { status: 'IN_REVIEW', label: 'En revisión' },
  { status: 'COMPLETED', label: 'Completada' },
];

const VALID_COLUMN_STATUSES = new Set<LogStatus>(KANBAN_COLUMNS.map((c) => c.status));
const normalizeColumnStatus = (status: LogStatus): LogStatus =>
  VALID_COLUMN_STATUSES.has(status) ? status : 'PENDING';

@Component({
  selector: 'app-kanban-board',
  standalone: true,
  imports: [AvatarComponent, IconComponent],
  templateUrl: './kanban-board.component.html',
  styleUrl: './kanban-board.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KanbanBoardComponent {
  readonly activities = input.required<ActivityItem[]>();
  readonly canMove = input<(activity: ActivityItem) => boolean>(() => true);
  readonly canEdit = input<boolean>(false);
  readonly busyIds = input<string[]>([]);
  readonly move = output<KanbanMoveEvent>();
  readonly edit = output<ActivityItem>();

  readonly columns = KANBAN_COLUMNS;
  readonly draggingId = signal<string | null>(null);
  readonly overColumn = signal<LogStatus | null>(null);

  readonly byColumn = computed(() => {
    const items = this.activities();
    return new Map<LogStatus, ActivityItem[]>(
      KANBAN_COLUMNS.map((col) => [
        col.status,
        items.filter((a) => normalizeColumnStatus(a.status) === col.status),
      ])
    );
  });

  xpOf(a: ActivityItem): number {
    return displayedXp(a);
  }

  isLocked(a: ActivityItem): boolean {
    return (
      a.status === 'COMPLETED' ||
      !this.canMove()(a) ||
      this.busyIds().includes(a.activityId)
    );
  }

  targetsFor(a: ActivityItem): KanbanColumn[] {
    return this.columns.filter((c) => c.status !== a.status);
  }

  onDragStart(event: DragEvent, a: ActivityItem): void {
    if (this.isLocked(a)) {
      event.preventDefault();
      return;
    }
    event.dataTransfer?.setData('text/plain', a.activityId);
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
    this.draggingId.set(a.activityId);
  }

  onDragEnd(): void {
    this.draggingId.set(null);
    this.overColumn.set(null);
  }

  onDragOver(event: DragEvent, column: LogStatus): void {
    if (!this.draggingId()) return;
    event.preventDefault();
    this.overColumn.set(column);
  }

  onDrop(event: DragEvent, column: LogStatus): void {
    event.preventDefault();
    const id = this.draggingId() ?? event.dataTransfer?.getData('text/plain');
    this.onDragEnd();
    const activity = this.activities().find((a) => a.activityId === id);
    if (activity) this.requestMove(activity, column);
  }

  requestMove(activity: ActivityItem, target: LogStatus): void {
    if (this.isLocked(activity) || activity.status === target) return;
    this.move.emit({ activity, target });
  }

  onSelectChange(activity: ActivityItem, event: Event): void {
    const select = event.target as HTMLSelectElement;
    const target = select.value as LogStatus;
    select.value = '';
    if (target) this.requestMove(activity, target);
  }

  onEditClick(event: Event, activity: ActivityItem): void {
    event.stopPropagation();
    if (this.canEdit()) {
      this.edit.emit(activity);
    }
  }
}
