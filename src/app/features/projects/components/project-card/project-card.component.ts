import { CommonModule, DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { Project } from '../../../../core/models/project.model';
import { BadgeComponent } from '../../../../shared/components/atoms/badge/badge.component';
import { ProgressBarComponent } from '../../../../shared/components/atoms/progress-bar/progress-bar.component';

@Component({
  selector: 'app-project-card',
  standalone: true,
  imports: [CommonModule, DatePipe, BadgeComponent, ProgressBarComponent],
  templateUrl: './project-card.component.html',
  styleUrl: './project-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectCardComponent {
  @Input({ required: true }) project!: Project;
  @Output() select = new EventEmitter<string>();

  get progressPercentage(): number {
    const total = this.project.totalTasksCount ?? 0;
    const completed = this.project.completedTasksCount ?? 0;
    if (total <= 0) return 0;
    return Math.min(100, Math.round((completed / total) * 100));
  }

  onCardClick(): void {
    this.select.emit(this.project.id);
  }
}
