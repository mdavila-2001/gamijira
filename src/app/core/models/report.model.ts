import type { AvatarLoadout } from './avatar.model';

export interface ProjectSummary {
  projectId: string;
  totalActivities: number;
  completedTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  completionPercentage: number;
  restExcusedTasks: number;
  totalXpGenerated: number;
  activeMembersCount: number;
}

export interface TrendDataPoint {
  date: string;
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
  avatarLoadout?: AvatarLoadout;
}

export interface ActivityProgress {
  activityId: string;
  title: string;
  activityType: 'ONCE' | 'RECURRING';
  assignedToUsername: string | null;
  xpReward: number;
  scheduledCount: number;
  completedCount: number;
  inProgressCount: number;
  pendingCount: number;
  completionPercentage: number;
  totalXpEarned: number;
  lastCompletedAt: string | null;
}

export type PredefinedDateRange = 'LAST_7_DAYS' | 'LAST_30_DAYS' | 'THIS_MONTH';

export interface DateRangeFilter {
  from: string;
  to: string;
  preset: PredefinedDateRange;
}

