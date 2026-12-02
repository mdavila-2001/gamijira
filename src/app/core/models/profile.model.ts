export type MasteryKey = 'CONSISTENCY' | 'EXECUTION' | 'COLLABORATION';

export interface Mastery {
  key: MasteryKey;
  label: string;
  count: number;
  level: number;
  /** 0 a 100; 100 en el nivel máximo. */
  progressPercent: number;
  /** Total de tareas que abren el siguiente nivel; null en el nivel máximo. */
  nextAt: number | null;
}

export interface ProfileSummary {
  recurringCompleted: number;
  onceCompleted: number;
  teamCompleted: number;
  masteries: Mastery[];
}
