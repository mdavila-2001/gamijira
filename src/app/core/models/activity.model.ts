export type ActivityType = 'ONCE' | 'RECURRING';
export type LogStatus = 'PENDING' | 'IN_PROGRESS' | 'IN_REVIEW' | 'COMPLETED' | 'SKIPPED';
export type RecurrenceFrequency = 'DAILY' | 'WEEKDAYS' | 'WEEKLY';

export interface RecurrencePattern {
  freq: RecurrenceFrequency;
  days?: number[]; // [1, 2, 3, 4, 5, 6, 7]
}

export interface ActivityItem {
  activityId: string;
  projectId: string;
  title: string;
  description?: string | null;
  activityType: ActivityType;
  recurrencePattern?: RecurrencePattern | null;
  xpReward: number;
  assignedTo?: string | null;
  assignedUsername?: string | null;
  logId?: string;
  executionDate: string;
  status: LogStatus;
  xpEarned: number;
  completedAt?: string | null;
  dueDate?: string | null;
}

export interface ProjectActivityItem {
  activityId: string;
  title: string;
  description: string | null;
  activityType: ActivityType;
  recurrencePattern: RecurrencePattern | null;
  dueDate: string | null;
  xpReward: number;
  assignedTo: string | null;
  assignedUsername: string | null;
  createdAt: string;
}

export interface CreateActivityPayload {
  projectId: string;
  title: string;
  description?: string;
  activityType: ActivityType;
  recurrencePattern?: RecurrencePattern;
  dueDate?: string;
  /** Solo lo puede definir un SUPER_ADMIN; si se omite, el backend usa 50. */
  xpReward?: number;
  assignedTo?: string | null;
}

export interface CompleteActivityPayload {
  projectId: string;
  activityId: string;
  executionDate?: string;
}

/** Estados a los que se puede mover una tarjeta; COMPLETED va por /complete (otorga XP). */
export type MovableStatus = 'PENDING' | 'IN_PROGRESS' | 'IN_REVIEW';

export interface UpdateActivityStatusPayload {
  projectId: string;
  activityId: string;
  status: MovableStatus;
  /** Estado previo, para revertir el movimiento optimista si el API falla. */
  previousStatus: LogStatus;
  executionDate?: string;
}

export interface ActivityStatusResponse {
  logId: string;
  activityId: string;
  status: LogStatus;
  executionDate: string;
}

export interface CompletionResponse {
  logId: string;
  activityId: string;
  status: LogStatus;
  xpEarned: number;
  baseXp: number;
  streakMultiplier: number;
  currentStreak: number;
  newTotalXp: number;
  currentLevel: number;
  levelUp: boolean;
  completedAt: string;
}

