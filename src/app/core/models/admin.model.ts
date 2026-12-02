import { SystemRole } from './user.model';

export interface AdminUser {
  id: string;
  email: string;
  username: string;
  firstName: string;
  paternalSurname: string;
  systemRole: SystemRole;
  totalXp: number;
  currentLevel: number;
  currentStreak: number;
  isActive: boolean;
}

export interface AdminActivity {
  activityId: string;
  title: string;
  activityType: 'ONCE' | 'RECURRING';
  xpReward: number;
  projectId: string;
  projectName: string;
}

export interface GamificationSettings {
  streakBonusPerDay: number;
  maxStreakDays: number;
  levelFactor: number;
  /** Monedas por XP ganado al completar. */
  coinRate: number;
  /** Tope de monedas por día UTC. */
  dailyCoinCap: number;
  /** Minutos que debe tener una tarea única para pagar recompensa. */
  minTaskAgeMinutes: number;
  /** Monedas del cofre al derrotar al Boss semanal. */
  bossReward: number;
}

export interface AdminStatsTopUser {
  id: string;
  username: string;
  firstName: string;
  paternalSurname: string;
  totalXp: number;
  currentLevel: number;
  currentStreak: number;
}

export interface AdminStatsProjectSummary {
  id: string;
  name: string;
  totalActivities: number;
  completedLogs: number;
}

export interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  superAdmins: number;
  totalProjects: number;
  activeProjects: number;
  totalActivities: number;
  onceActivities: number;
  recurringActivities: number;
  totalCompletions: number;
  completionsLast7Days: number;
  totalXpAwarded: number;
  averageLevel: number;
  maxStreak: number;
  topUsers: AdminStatsTopUser[];
  topProjects: AdminStatsProjectSummary[];
}
