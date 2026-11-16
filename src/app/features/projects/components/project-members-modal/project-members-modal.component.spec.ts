import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { AddMemberPayload } from '../../../../core/models/project.model';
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
});
