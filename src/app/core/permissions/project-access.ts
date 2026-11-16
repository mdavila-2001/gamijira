import { ActivityItem } from '../models/activity.model';
import { ProjectMember, ProjectRole } from '../models/project.model';
import { User } from '../models/user.model';

/**
 * Permisos del usuario dentro de un proyecto. Replica las reglas del backend
 * (`ProjectRoleGuard` y `validateAssignmentPermissions`) para ocultar en la UI
 * lo que el API respondería con 403. El backend sigue siendo quien decide.
 */
export interface ProjectAccess {
  /** Rol como miembro del proyecto; null si aún no se conoce o no es miembro. */
  role: ProjectRole | null;
  /** Un SUPER_ADMIN pasa el guard de proyecto aunque no sea miembro. */
  isSuperAdmin: boolean;
  userId: string | null;
}

export function resolveProjectAccess(
  members: ProjectMember[],
  user: User | null
): ProjectAccess {
  const membership = user ? members.find((m) => m.userId === user.id) : undefined;
  return {
    role: membership?.role ?? null,
    isSuperAdmin: user?.systemRole === 'SUPER_ADMIN',
    userId: user?.id ?? null,
  };
}

/** Solo el OWNER vincula o quita miembros. */
export function canManageMembers(access: ProjectAccess): boolean {
  return access.role === 'OWNER' || access.isSuperAdmin;
}

/** OWNER y MEMBER crean y completan actividades; el VIEWER solo mira. */
export function canEditActivities(access: ProjectAccess): boolean {
  return access.role === 'OWNER' || access.role === 'MEMBER' || access.isSuperAdmin;
}

/**
 * Completar: hay que poder editar, y si la actividad está asignada a otra
 * persona solo puede completarla el OWNER del proyecto.
 */
export function canCompleteActivity(
  access: ProjectAccess,
  activity: Pick<ActivityItem, 'assignedTo'>
): boolean {
  if (!canEditActivities(access)) {
    return false;
  }
  if (!activity.assignedTo || activity.assignedTo === access.userId) {
    return true;
  }
  return access.role === 'OWNER';
}
