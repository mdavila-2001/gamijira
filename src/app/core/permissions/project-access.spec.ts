import { describe, expect, it } from 'vitest';
import { ProjectMember, ProjectRole } from '../models/project.model';
import { User } from '../models/user.model';
import {
  canCompleteActivity,
  canEditActivities,
  canManageMembers,
  resolveProjectAccess,
} from './project-access';

const user = (id: string, systemRole: User['systemRole'] = 'USER'): User => ({
  id,
  email: `${id}@t.local`,
  username: id,
  firstName: id,
  middleName: null,
  paternalSurname: 'T',
  maternalSurname: null,
  systemRole,
  totalXp: 0,
  currentLevel: 1,
  currentStreak: 0,
});

const member = (userId: string, role: ProjectRole): ProjectMember => ({
  id: `m-${userId}`,
  projectId: 'p1',
  userId,
  role,
  joinedAt: '2026-11-16',
});

const members = [member('ana', 'OWNER'), member('beto', 'MEMBER'), member('carla', 'VIEWER')];

describe('project-access', () => {
  it('Given members and a user, Then resolves the role from the membership', () => {
    expect(resolveProjectAccess(members, user('beto')).role).toBe('MEMBER');
    expect(resolveProjectAccess(members, user('zoe')).role).toBeNull();
    expect(resolveProjectAccess([], user('ana')).role).toBeNull();
    expect(resolveProjectAccess(members, null)).toEqual({ role: null, isSuperAdmin: false, userId: null });
  });

  it('Only OWNER (or SUPER_ADMIN) can manage members', () => {
    expect(canManageMembers(resolveProjectAccess(members, user('ana')))).toBe(true);
    expect(canManageMembers(resolveProjectAccess(members, user('beto')))).toBe(false);
    expect(canManageMembers(resolveProjectAccess(members, user('carla')))).toBe(false);
    expect(canManageMembers(resolveProjectAccess(members, user('root', 'SUPER_ADMIN')))).toBe(true);
  });

  it('OWNER and MEMBER can edit activities; VIEWER and unknown cannot', () => {
    expect(canEditActivities(resolveProjectAccess(members, user('ana')))).toBe(true);
    expect(canEditActivities(resolveProjectAccess(members, user('beto')))).toBe(true);
    expect(canEditActivities(resolveProjectAccess(members, user('carla')))).toBe(false);
    expect(canEditActivities(resolveProjectAccess([], user('ana')))).toBe(false);
  });

  describe('canCompleteActivity', () => {
    const unassigned = { assignedTo: null };
    const ofBeto = { assignedTo: 'beto' };

    it('VIEWER can never complete', () => {
      const viewer = resolveProjectAccess(members, user('carla'));
      expect(canCompleteActivity(viewer, unassigned)).toBe(false);
    });

    it('MEMBER completes unassigned and own activities, not those of others', () => {
      const beto = resolveProjectAccess(members, user('beto'));
      expect(canCompleteActivity(beto, unassigned)).toBe(true);
      expect(canCompleteActivity(beto, ofBeto)).toBe(true);
      expect(canCompleteActivity(beto, { assignedTo: 'ana' })).toBe(false);
    });

    it('OWNER completes activities assigned to anyone', () => {
      const ana = resolveProjectAccess(members, user('ana'));
      expect(canCompleteActivity(ana, ofBeto)).toBe(true);
    });

    it('SUPER_ADMIN non-member completes unassigned but not others (backend needs OWNER membership)', () => {
      const root = resolveProjectAccess(members, user('root', 'SUPER_ADMIN'));
      expect(canCompleteActivity(root, unassigned)).toBe(true);
      expect(canCompleteActivity(root, ofBeto)).toBe(false);
    });
  });
});
