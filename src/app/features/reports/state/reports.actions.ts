import { createActionGroup, props } from '@ngrx/store';
import {
  ActivityProgress,
  MemberContribution,
  PredefinedDateRange,
  ProjectSummary,
  ProjectTrends,
} from '../../../core/models/report.model';

export const ReportsPageActions = createActionGroup({
  source: 'Reports Page',
  events: {
    Enter: props<{ projectId: string }>(),
    'Change Date Preset': props<{
      projectId: string;
      preset: PredefinedDateRange;
    }>(),
    'Refresh Data': props<{ projectId: string }>(),
  },
});

export const ReportsApiActions = createActionGroup({
  source: 'Reports API',
  events: {
    'Load Reports Success': props<{
      summary: ProjectSummary;
      trends: ProjectTrends;
      members: MemberContribution[];
      activities: ActivityProgress[];
    }>(),
    'Load Reports Failure': props<{ error: string }>(),
    'Load Trends Success': props<{ trends: ProjectTrends }>(),
    'Load Trends Failure': props<{ error: string }>(),
  },
});

