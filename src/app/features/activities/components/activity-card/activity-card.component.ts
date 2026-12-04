import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { ActivityItem } from '../../../../core/models/activity.model';
import { AvatarComponent } from '../../../../shared/components/atoms/avatar/avatar.component';
import { BadgeComponent } from '../../../../shared/components/atoms/badge/badge.component';
import { ButtonComponent } from '../../../../shared/components/atoms/button/button.component';
import { CheckboxComponent } from '../../../../shared/components/atoms/checkbox/checkbox.component';
import { IconComponent } from '../../../../shared/components/atoms/icon/icon.component';
import { displayedXp } from '../../utils/xp-display.util';

@Component({
  selector: 'app-activity-card',
  standalone: true,
  imports: [
    CommonModule,
    CheckboxComponent,
    BadgeComponent,
    AvatarComponent,
    ButtonComponent,
    IconComponent,
  ],
  templateUrl: './activity-card.component.html',
  styleUrl: './activity-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActivityCardComponent {
  @Input({ required: true }) activity!: ActivityItem;
  @Input() isCompleting = false;
  @Input() canComplete = true;
  @Input() canEdit = false;
  @Output() complete = new EventEmitter<string>();
  @Output() edit = new EventEmitter<ActivityItem>();

  get xp(): number {
    return displayedXp(this.activity);
  }

  get isCompleted(): boolean {
    return this.activity.status === 'COMPLETED';
  }

  get typeLabel(): string {
    if (this.activity.activityType === 'RECURRING') {
      const freq = this.activity.recurrencePattern?.freq;
      if (freq === 'WEEKDAYS') return 'Recurrente: Lun-Vie';
      if (freq === 'WEEKLY') return 'Recurrente: Semanal';
      return 'Recurrente: Diaria';
    }
    return 'Única';
  }

  onCompleteClick(): void {
    if (!this.isCompleted && !this.isCompleting && this.canComplete) {
      this.complete.emit(this.activity.activityId);
    }
  }

  onEditClick(): void {
    if (this.canEdit) {
      this.edit.emit(this.activity);
    }
  }
}
