export interface ProjectSummary {
  projectId: string;
  totalActivities: number;
  completedTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  completionPercentage: number;
  totalXpGenerated: number;
  activeMembersCount: number;
}

export interface TrendDataPoint {
  date: string; // YYYY-MM-DD
  completedCount: number;
  totalScheduledCount: number;
  xpEarned: number;
}

export interface ProjectTrends {
  projectId: string;
  from: string;
  to: string;
  totalDataPoints: number;
  series: TrendDataPoint[];
}

export interface MemberContribution {
  userId: string;
  username: string;
  fullName: string;
  assignedTasksCount: number;
  completedTasksCount: number;
  completionPercentage: number;
  totalXpContributed: number;
}

export type PredefinedDateRange = 'LAST_7_DAYS' | 'LAST_30_DAYS' | 'THIS_MONTH';

export interface DateRangeFilter {
  from: string;
  to: string;
  preset: PredefinedDateRange;
}

