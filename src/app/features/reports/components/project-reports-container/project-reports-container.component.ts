import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { ChartData } from 'chart.js';
import {
  DateRangeFilter,
  PredefinedDateRange,
  ProjectSummary,
} from '../../../../core/models/report.model';
import {
  AlertComponent,
  ButtonComponent,
  NavbarComponent,
  SpinnerComponent,
} from '../../../../shared/components';
import { ReportsPageActions } from '../../state/reports.actions';
import {
  selectActivityProgressChartData,
  selectDateRange,
  selectDonutChartData,
  selectIsReportsLoading,
  selectLineTrendChartData,
  selectMemberBarChartData,
  selectProjectSummary,
  selectReportsError,
} from '../../state/reports.selectors';
import { ActivityProgressChartComponent } from '../activity-progress-chart/activity-progress-chart.component';
import { DonutChartComponent } from '../donut-chart/donut-chart.component';
import { KpiStatCardComponent } from '../kpi-stat-card/kpi-stat-card.component';
import { LineTrendChartComponent } from '../line-trend-chart/line-trend-chart.component';
import { MemberBarChartComponent } from '../member-bar-chart/member-bar-chart.component';

@Component({
  selector: 'app-project-reports-container',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    ButtonComponent,
    SpinnerComponent,
    AlertComponent,
    KpiStatCardComponent,
    DonutChartComponent,
    LineTrendChartComponent,
    MemberBarChartComponent,
    ActivityProgressChartComponent,
  ],
  templateUrl: './project-reports-container.component.html',
  styleUrl: './project-reports-container.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectReportsContainerComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);

  public projectId = '';

  public readonly summary$: Observable<ProjectSummary | null> =
    this.store.select(selectProjectSummary);
  public readonly donutData$: Observable<ChartData<'doughnut'> | null> =
    this.store.select(selectDonutChartData);
  public readonly trendData$: Observable<ChartData<'line'> | null> =
    this.store.select(selectLineTrendChartData);
  public readonly memberData$: Observable<ChartData<'bar'> | null> =
    this.store.select(selectMemberBarChartData);
  public readonly activityData$: Observable<ChartData<'bar'> | null> =
    this.store.select(selectActivityProgressChartData);
  public readonly dateRange$: Observable<DateRangeFilter> =
    this.store.select(selectDateRange);
  public readonly isLoading$: Observable<boolean> = this.store.select(
    selectIsReportsLoading
  );
  public readonly error$: Observable<string | null> =
    this.store.select(selectReportsError);

  ngOnInit(): void {
    const id =
      this.route.snapshot.paramMap.get('id') ||
      this.route.parent?.snapshot.paramMap.get('id') ||
      '';
    this.projectId = id;

    if (this.projectId) {
      this.store.dispatch(ReportsPageActions.enter({ projectId: this.projectId }));
    }
  }

  /** Altura del gráfico horizontal: crece con la cantidad de actividades. */
  public activityChartHeight(count: number): number {
    return Math.max(280, count * 38 + 90);
  }

  /**
   * Total de tareas programadas (completadas + pendientes + en progreso).
   * Es la misma base con la que el backend calcula el porcentaje de
   * cumplimiento, así el KPI "2 / 4" y el "50 %" nunca se contradicen.
   */
  public scheduledTasks(summary: ProjectSummary): number {
    return summary.completedTasks + summary.pendingTasks + summary.inProgressTasks;
  }

  public onRangeChange(preset: PredefinedDateRange): void {
    if (this.projectId) {
      this.store.dispatch(
        ReportsPageActions.changeDatePreset({
          projectId: this.projectId,
          preset,
        })
      );
    }
  }

  public onRefresh(): void {
    if (this.projectId) {
      this.store.dispatch(
        ReportsPageActions.refreshData({ projectId: this.projectId })
      );
    }
  }
}
