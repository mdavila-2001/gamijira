import { describe, expect, it } from 'vitest';
import {
  ActivityProgress,
  MemberContribution,
  ProjectSummary,
  ProjectTrends,
} from '../../../core/models/report.model';
import {
  selectActivityProgressChartData,
  selectDonutChartData,
  selectLineTrendChartData,
  selectMemberBarChartData,
} from './reports.selectors';

describe('Reports Selectors', () => {
  describe('selectDonutChartData', () => {
    it('Given a summary with completed, in-progress and pending tasks, When selectDonutChartData is executed, Then returns ChartData with exact counts and flat semantic palette', () => {
      const summary: ProjectSummary = {
        projectId: 'proj-1',
        totalActivities: 30,
        completedTasks: 15,
        inProgressTasks: 5,
        pendingTasks: 10,
        completionPercentage: 50,
        restExcusedTasks: 0,
        totalXpGenerated: 500,
        activeMembersCount: 3,
      };

      const chartData = selectDonutChartData.projector(summary);

      expect(chartData).not.toBeNull();
      expect(chartData?.labels).toEqual(['Completadas', 'En Progreso', 'Pendientes']);
      expect(chartData?.datasets[0].data).toEqual([15, 5, 10]);
      expect(chartData?.datasets[0].backgroundColor).toEqual([
        '#10b981',
        '#22d3ee',
        '#f59e0b',
      ]);
      expect(chartData?.datasets[0].borderColor).toBe('transparent');
    });

    it('Given a null summary, When selectDonutChartData is executed, Then returns null', () => {
      const chartData = selectDonutChartData.projector(null);
      expect(chartData).toBeNull();
    });
  });

  describe('selectLineTrendChartData', () => {
    it('Given a time series with dates in YYYY-MM-DD format, When selectLineTrendChartData is executed, Then labels are formatted to DD/MM and datasets map completed tasks and XP', () => {
      const trends: ProjectTrends = {
        projectId: 'proj-1',
        from: '2026-10-29',
        to: '2026-10-31',
        totalDataPoints: 2,
        series: [
          {
            date: '2026-10-30',
            completedCount: 6,
            totalScheduledCount: 10,
            xpEarned: 350,
          },
          {
            date: '2026-10-31',
            completedCount: 8,
            totalScheduledCount: 12,
            xpEarned: 450,
          },
        ],
      };

      const chartData = selectLineTrendChartData.projector(trends);

      expect(chartData).not.toBeNull();
      expect(chartData?.labels).toEqual(['30/10', '31/10']);
      expect(chartData?.datasets.length).toBe(2);

      const completedDataset = chartData?.datasets[0];
      expect(completedDataset?.label).toBe('Actividades Completadas');
      expect(completedDataset?.data).toEqual([6, 8]);
      expect(completedDataset?.borderColor).toBe('#10b981');

      const xpDataset = chartData?.datasets[1];
      expect(xpDataset?.label).toBe('XP Generado');
      expect(xpDataset?.data).toEqual([350, 450]);
      expect(xpDataset?.borderColor).toBe('#e11d48');
      expect((xpDataset as { yAxisID?: string }).yAxisID).toBe('y1');
    });

    it('Given null or empty series, When selectLineTrendChartData is executed, Then returns null', () => {
      expect(selectLineTrendChartData.projector(null)).toBeNull();
      expect(
        selectLineTrendChartData.projector({
          projectId: 'p1',
          from: '2026-10-01',
          to: '2026-10-02',
          totalDataPoints: 0,
          series: [],
        })
      ).toBeNull();
    });
  });

  describe('selectMemberBarChartData', () => {
    it('Given members contributions, When selectMemberBarChartData is executed, Then datasets are configured with completed and assigned tasks', () => {
      const members: MemberContribution[] = [
        {
          userId: 'u1',
          username: 'jdoe',
          fullName: 'John Doe',
          assignedTasksCount: 12,
          completedTasksCount: 9,
          completionPercentage: 75,
          totalXpContributed: 450,
        },
        {
          userId: 'u2',
          username: 'asmith',
          fullName: 'Alice Smith',
          assignedTasksCount: 8,
          completedTasksCount: 7,
          completionPercentage: 87.5,
          totalXpContributed: 350,
        },
      ];

      const chartData = selectMemberBarChartData.projector(members);

      expect(chartData).not.toBeNull();
      expect(chartData?.labels).toEqual(['jdoe', 'asmith']);
      expect(chartData?.datasets[0].label).toBe('Tareas Cumplidas');
      expect(chartData?.datasets[0].data).toEqual([9, 7]);
      expect(chartData?.datasets[0].backgroundColor).toBe('#e11d48');

      expect(chartData?.datasets[1].label).toBe('Tareas Asignadas');
      expect(chartData?.datasets[1].data).toEqual([12, 8]);
      expect(chartData?.datasets[1].backgroundColor).toBe('#6b7280');
    });

    it('Given an empty members array, When selectMemberBarChartData is executed, Then returns null', () => {
      expect(selectMemberBarChartData.projector([])).toBeNull();
    });
  });

  describe('selectActivityProgressChartData', () => {
    const activity = (over: Partial<ActivityProgress>): ActivityProgress => ({
      activityId: 'a',
      title: 'Leer',
      activityType: 'RECURRING',
      assignedToUsername: null,
      xpReward: 50,
      scheduledCount: 4,
      completedCount: 3,
      inProgressCount: 0,
      pendingCount: 1,
      completionPercentage: 75,
      totalXpEarned: 150,
      lastCompletedAt: null,
      ...over,
    });

    it('Given activities, When selector runs, Then builds stacked datasets and labels with the completion percentage', () => {
      const data = selectActivityProgressChartData.projector([
        activity({}),
        activity({
          activityId: 'b',
          title: 'Correr',
          completedCount: 0,
          pendingCount: 2,
          inProgressCount: 1,
          completionPercentage: 0,
        }),
      ]);

      expect(data?.labels).toEqual(['Leer (75%)', 'Correr (0%)']);
      expect(data?.datasets.map((d) => d.label)).toEqual([
        'Completadas',
        'En Progreso',
        'Pendientes',
      ]);
      expect(data?.datasets[0].data).toEqual([3, 0]);
      expect(data?.datasets[1].data).toEqual([0, 1]);
      expect(data?.datasets[2].data).toEqual([1, 2]);
    });

    it('Given an empty list, When selector runs, Then returns null', () => {
      expect(selectActivityProgressChartData.projector([])).toBeNull();
    });
  });
});
