export type ActivityType = 'ONCE' | 'RECURRING';
export type LogStatus = 'PENDING' | 'IN_PROGRESS' | 'IN_REVIEW' | 'COMPLETED' | 'SKIPPED';
export type RecurrenceFrequency = 'DAILY' | 'WEEKDAYS' | 'WEEKLY';

export interface RecurrencePattern {
  freq: RecurrenceFrequency;
  days?: number[];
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
  xpReward?: number;
  assignedTo?: string | null;
}

export interface EditableActivity {
  activityId: string;
  projectId: string;
  title: string;
  description?: string | null;
  activityType: ActivityType;
  recurrencePattern?: RecurrencePattern | null;
  dueDate?: string | null;
  xpReward: number;
  assignedTo?: string | null;
}

export interface UpdateActivityPayload {
  title: string;
  description?: string | null;
  activityType: ActivityType;
  recurrencePattern?: RecurrencePattern | null;
  dueDate?: string | null;
  xpReward?: number;
  assignedTo?: string | null;
}

export interface CompleteActivityPayload {
  projectId: string;
  activityId: string;
  executionDate?: string;
}

export type MovableStatus = 'PENDING' | 'IN_PROGRESS' | 'IN_REVIEW';

export interface UpdateActivityStatusPayload {
  projectId: string;
  activityId: string;
  status: MovableStatus;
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
  /** true si se completó sin recompensa por ser una tarea única demasiado reciente. */
  rewardWithheld: boolean;
  /** Monedas ganadas en esta completación. */
  coinsEarned: number;
  /** Saldo del beneficiario tras completar. */
  coinBalance: number;
  /** Congeladores de racha gastados para cubrir días perdidos. */
  streakFreezeUsed?: number;
  /** Quien recibe XP y monedas; puede no ser quien hizo la petición (un dueño completando la tarea de otro). */
  beneficiaryUserId: string;
}

