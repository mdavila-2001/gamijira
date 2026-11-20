import { ActivityItem } from '../models/activity.model';
import { ProjectMember, ProjectRole } from '../models/project.model';
import { User } from '../models/user.model';

export interface ProjectAccess {
  role: ProjectRole | null;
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

export function canManageMembers(access: ProjectAccess): boolean {
  return access.role === 'OWNER' || access.isSuperAdmin;
}

export function canEditActivities(access: ProjectAccess): boolean {
  return access.role === 'OWNER' || access.role === 'MEMBER' || access.isSuperAdmin;
}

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
