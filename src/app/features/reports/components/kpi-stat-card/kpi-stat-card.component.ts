import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export type KpiStatusColor = 'emerald' | 'amber' | 'indigo' | 'orange';

@Component({
  selector: 'app-kpi-stat-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './kpi-stat-card.component.html',
  styleUrl: './kpi-stat-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KpiStatCardComponent {
  @Input({ required: true }) title!: string;
  @Input({ required: true }) value!: string | number;
  @Input() subtitle?: string;
  @Input() iconName: string = 'Activity';
  @Input() statusColor: KpiStatusColor = 'indigo';
  @Input() primary = false;
}
