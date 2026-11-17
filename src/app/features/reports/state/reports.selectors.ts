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

// 1. Selector para Gráfica de Dona (Distribución de Estados)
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
          backgroundColor: ['#10B981', '#0EA5E9', '#F59E0B'],
          borderColor: '#1E293B',
          borderWidth: 2,
          hoverOffset: 4,
        },
      ],
    };
  }
);

// 2. Selector para Gráfica de Líneas / Tendencia Temporal
export const selectLineTrendChartData = createSelector(
  selectProjectTrends,
  (trends): ChartData<'line'> | null => {
    if (!trends || !trends.series || trends.series.length === 0) return null;

    const labels = trends.series.map((item) => {
      // Formatear a DD/MM
      const parts = item.date.split('-');
      return `${parts[2]}/${parts[1]}`;
    });

    return {
      labels,
      datasets: [
        {
          label: 'Actividades Completadas',
          data: trends.series.map((item) => item.completedCount),
          borderColor: '#10B981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          fill: true,
          tension: 0.2,
          pointRadius: 3,
          pointBackgroundColor: '#10B981',
        },
        {
          label: 'XP Generado',
          data: trends.series.map((item) => item.xpEarned),
          borderColor: '#EAB308',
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

// 3. Selector para Gráfica de Barras (Aporte por Colaborador)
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
          backgroundColor: '#6366F1',
          borderRadius: 4,
        },
        {
          label: 'Tareas Asignadas',
          data: members.map((m) => m.assignedTasksCount),
          backgroundColor: '#334155',
          borderRadius: 4,
        },
      ],
    };
  }
);


// 4. Selector para Gráfica de Barras Apiladas (Avance por Actividad)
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
          backgroundColor: '#10B981',
          borderRadius: 4,
        },
        {
          label: 'En Progreso',
          data: activities.map((a) => a.inProgressCount),
          backgroundColor: '#0EA5E9',
          borderRadius: 4,
        },
        {
          label: 'Pendientes',
          data: activities.map((a) => a.pendingCount),
          backgroundColor: '#F59E0B',
          borderRadius: 4,
        },
      ],
    };
  }
);
