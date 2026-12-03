import { CommonModule } from '@angular/common';
import { HeroAvatarComponent } from '../../../../shared/components/atoms/hero-avatar/hero-avatar.component';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';
import { ChartData } from 'chart.js';
import { Observable } from 'rxjs';
import {
  ActivityProgress,
  DateRangeFilter,
  MemberContribution,
  PredefinedDateRange,
  ProjectSummary,
} from '../../../../core/models/report.model';
import {
  AlertComponent,
  BreadcrumbItem,
  ButtonComponent,
  IconComponent,
  PageHeaderComponent,
  SpinnerComponent,
} from '../../../../shared/components';
import { ReportsPageActions } from '../../state/reports.actions';
import {
  selectActivityProgress,
  selectActivityProgressChartData,
  selectDateRange,
  selectDonutChartData,
  selectIsReportsLoading,
  selectLineTrendChartData,
  selectMemberBarChartData,
  selectProjectMembers,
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
    PageHeaderComponent,
    ButtonComponent,
    IconComponent,
    HeroAvatarComponent,
    SpinnerComponent,
    AlertComponent,
    KpiStatCardComponent,
    DonutChartComponent,
    LineTrendChartComponent,
    MemberBarChartComponent,
    ActivityProgressChartComponent,
  ],
  templateUrl: './project-reports-container.component.html',
  styleUrl: './project-reports-container.component.css',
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
  public readonly membersList$: Observable<MemberContribution[]> =
    this.store.select(selectProjectMembers);
  public readonly activitiesList$: Observable<ActivityProgress[]> =
    this.store.select(selectActivityProgress);
  public readonly dateRange$: Observable<DateRangeFilter> =
    this.store.select(selectDateRange);
  public readonly isLoading$: Observable<boolean> = this.store.select(
    selectIsReportsLoading
  );
  public readonly error$: Observable<string | null> =
    this.store.select(selectReportsError);

  readonly breadcrumbs = computed<BreadcrumbItem[]>(() => [
    { label: 'Proyectos', url: '/projects' },
    { label: 'Actividades', url: ['/projects', this.projectId, 'activities'] },
    { label: 'Reportes' },
  ]);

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

  public activityChartHeight(count: number): number {
    return Math.max(240, count * 34 + 80);
  }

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
