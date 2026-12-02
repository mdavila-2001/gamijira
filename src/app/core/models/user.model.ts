export type SystemRole = 'USER' | 'SUPER_ADMIN';

export interface User {
  id: string;
  email: string;
  username: string;
  firstName: string;
  middleName: string | null;
  paternalSurname: string;
  maternalSurname: string | null;
  systemRole: SystemRole;
  totalXp: number;
  currentLevel: number;
  currentStreak: number;
  /** Saldo de monedas; las sesiones guardadas antes de existir las monedas no lo traen. */
  coinBalance?: number;
}

