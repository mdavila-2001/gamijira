import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { AddMemberPayload, ProjectMember } from '../../../../core/models/project.model';
import { ProjectMembersModalComponent } from './project-members-modal.component';

describe('ProjectMembersModalComponent', () => {
  let component: ProjectMembersModalComponent;
  let fixture: ComponentFixture<ProjectMembersModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectMembersModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectMembersModalComponent);
    component = fixture.componentInstance;
    component.isOpen = true;
    fixture.detectChanges();
  });

  it('Given userId and selectedRole, When onAddUser is invoked, Then emits addMember payload', () => {
    let emitted: AddMemberPayload | null = null;
    component.addMember.subscribe((p) => (emitted = p));

    component.selectedRole = 'MEMBER';
    component.onAddUser('user-99');

    expect(emitted).toEqual({
      userId: 'user-99',
      role: 'MEMBER',
    });
  });

  it('Given member userId, When onRemoveMember is invoked, Then emits removeMember event', () => {
    let removedId: string | null = null;
    component.removeMember.subscribe((id) => (removedId = id));

    component.onRemoveMember('user-42');

    expect(removedId).toBe('user-42');
  });
  describe('avatares', () => {
    const loadout = { skinTone: 's2', hairStyle: 'h1', hairColor: 'c1', accentKey: 'crimson', headgear: null, eyewear: 'tactical', frame: null } as const;
    const user = (id: string, avatarLoadout?: typeof loadout) => ({
      id, username: id, email: `${id}@x.test`, firstName: id, paternalSurname: 'Test', ...(avatarLoadout ? { avatarLoadout } : {}),
    });

    it('Given a member with avatarLoadout, Then renders the layered avatar; without it, falls back to initials', () => {
      fixture.componentRef.setInput('members', [
        { id: 'm1', projectId: 'p', userId: 'ana', role: 'OWNER', joinedAt: '2026-11-16', user: user('ana', loadout) },
        { id: 'm2', projectId: 'p', userId: 'beto', role: 'MEMBER', joinedAt: '2026-11-16', user: user('beto') },
      ] as ProjectMember[]);
      fixture.detectChanges();

      expect(document.body.querySelectorAll('app-hero-avatar')).toHaveLength(1);
      expect(document.body.querySelectorAll('.members-list app-avatar')).toHaveLength(1);
    });
  });

  describe('permisos', () => {
    const members: ProjectMember[] = [
      { id: 'm1', projectId: 'p', userId: 'ana', role: 'OWNER', joinedAt: '2026-11-16' },
      { id: 'm2', projectId: 'p', userId: 'beto', role: 'MEMBER', joinedAt: '2026-11-16' },
    ];
    const render = (canManage: boolean): HTMLElement => {
      fixture.componentRef.setInput('members', members);
      fixture.componentRef.setInput('canManage', canManage);
      fixture.detectChanges();
      return document.body;
    };

    it('Given a non-owner, Then the invite section and "Quitar" are not rendered', () => {
      const root = render(false);

      expect(root.querySelector('.invite-section')).toBeNull();
      expect(root.textContent).not.toContain('Quitar');
      expect(root.textContent).toContain('Equipo Actual (2)');
    });

    it('Given the owner, Then the invite section and "Quitar" (only for non-owners) are rendered', () => {
      const root = render(true);

      expect(root.querySelector('.invite-section')).not.toBeNull();
      expect(root.textContent?.match(/Quitar/g)).toHaveLength(1);
    });
  });
});
