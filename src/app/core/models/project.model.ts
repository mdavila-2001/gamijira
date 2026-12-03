import type { AvatarLoadout } from './avatar.model';
export type ProjectRole = 'OWNER' | 'MEMBER' | 'VIEWER';

export interface ProjectMember {
  id: string;
  projectId: string;
  userId: string;
  role: ProjectRole;
  joinedAt: string;
  user?: {
    id: string;
    username: string;
    email: string;
    firstName: string;
    paternalSurname: string;
    avatarLoadout?: AvatarLoadout;
  };
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  ownerId: string;
  myRole: ProjectRole;
  isArchived: boolean;
  membersCount: number;
  completedTasksCount?: number;
  totalTasksCount?: number;
  createdAt: string;
  members?: ProjectMember[];
}

export interface CreateProjectPayload {
  name: string;
  description?: string;
}

export interface UpdateProjectPayload {
  name?: string;
  description?: string;
  isArchived?: boolean;
}

export interface AddMemberPayload {
  userId: string;
  role?: ProjectRole;
}

export interface UserSearchItem {
  id: string;
  username: string;
  email: string;
  firstName: string;
  paternalSurname: string;
}

