import { createSelector } from '@ngrx/store';
import { ChartData } from 'chart.js';
import { reportsFeature } from './reports.feature';

export const selectReportsState = reportsFeature.selectReportsState;
export const selectProjectSummary = reportsFeature.selectSummary;
export const selectProjectTrends = reportsFeature.selectTrends;
export const selectProjectMembers = reportsFeature.selectMembers;
export const selectActivityProgress = reportsFeature.selectActivities;
export const selectDateRange = reportsFeature.selectDateRange;
export const selectIsReportsLoading = reportsFeature.selectIsLoading;
export const selectReportsError = reportsFeature.selectError;

export const selectDonutChartData = createSelector(
  selectProjectSummary,
  (summary): ChartData<'doughnut'> | null => {
    if (!summary) return null;
    return {
      labels: ['Completadas', 'En Progreso', 'Pendientes'],
      datasets: [
        {
          data: [
            summary.completedTasks,
            summary.inProgressTasks,
            summary.pendingTasks,
          ],
          backgroundColor: ['#10b981', '#22d3ee', '#f59e0b'],
          borderColor: 'transparent',
          borderWidth: 2,
          hoverOffset: 4,
        },
      ],
    };
  }
);

export const selectLineTrendChartData = createSelector(
  selectProjectTrends,
  (trends): ChartData<'line'> | null => {
    if (!trends || !trends.series || trends.series.length === 0) return null;

    const labels = trends.series.map((item) => {
      const parts = item.date.split('-');
      return `${parts[2]}/${parts[1]}`;
    });

    return {
      labels,
      datasets: [
        {
          label: 'Actividades Completadas',
          data: trends.series.map((item) => item.completedCount),
          borderColor: '#10b981',
          backgroundColor: 'rgba(124, 178, 107, 0.12)',
          fill: true,
          tension: 0.2,
          pointRadius: 3,
          pointBackgroundColor: '#10b981',
        },
        {
          label: 'XP Generado',
          data: trends.series.map((item) => item.xpEarned),
          borderColor: '#e11d48',
          backgroundColor: 'transparent',
          borderDash: [4, 4],
          tension: 0.2,
          pointRadius: 2,
          yAxisID: 'y1',
        },
      ],
    };
  }
);

export const selectMemberBarChartData = createSelector(
  selectProjectMembers,
  (members): ChartData<'bar'> | null => {
    if (!members || members.length === 0) return null;

    return {
      labels: members.map((m) => m.username),
      datasets: [
        {
          label: 'Tareas Cumplidas',
          data: members.map((m) => m.completedTasksCount),
          backgroundColor: '#e11d48',
          borderRadius: 4,
        },
        {
          label: 'Tareas Asignadas',
          data: members.map((m) => m.assignedTasksCount),
          backgroundColor: '#6b7280',
          borderRadius: 4,
        },
      ],
    };
  }
);

export const selectActivityProgressChartData = createSelector(
  selectActivityProgress,
  (activities): ChartData<'bar'> | null => {
    if (!activities || activities.length === 0) return null;

    const labels = activities.map(
      (a) => `${a.title} (${a.completionPercentage}%)`
    );

    return {
      labels,
      datasets: [
        {
          label: 'Completadas',
          data: activities.map((a) => a.completedCount),
          backgroundColor: '#10b981',
          borderRadius: 4,
        },
        {
          label: 'En Progreso',
          data: activities.map((a) => a.inProgressCount),
          backgroundColor: '#22d3ee',
          borderRadius: 4,
        },
        {
          label: 'Pendientes',
          data: activities.map((a) => a.pendingCount),
          backgroundColor: '#f59e0b',
          borderRadius: 4,
        },
      ],
    };
  }
);
