import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  AddMemberPayload,
  ProjectMember,
  ProjectRole,
  UserSearchItem,
} from '../../../../core/models/project.model';
import { HeroAvatarComponent } from '../../../../shared/components/atoms/hero-avatar/hero-avatar.component';
import { AvatarComponent } from '../../../../shared/components/atoms/avatar/avatar.component';
import { BadgeComponent } from '../../../../shared/components/atoms/badge/badge.component';
import { ButtonComponent } from '../../../../shared/components/atoms/button/button.component';
import { AlertComponent } from '../../../../shared/components/molecules/alert/alert.component';
import { ModalComponent } from '../../../../shared/components/organisms/modal/modal.component';

@Component({
  selector: 'app-project-members-modal',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ModalComponent,
    ButtonComponent,
    BadgeComponent,
    HeroAvatarComponent,
    AvatarComponent,
    AlertComponent,
  ],
  templateUrl: './project-members-modal.component.html',
  styleUrl: './project-members-modal.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectMembersModalComponent {
  @Input() isOpen = false;
  @Input() members: ProjectMember[] = [];
  @Input() searchResults: UserSearchItem[] = [];
  @Input() isSearching = false;
  @Input() isSubmitting = false;
  @Input() errorMessage: string | null = null;
  @Input() canManage = false;

  @Output() close = new EventEmitter<void>();
  @Output() searchUser = new EventEmitter<string>();
  @Output() addMember = new EventEmitter<AddMemberPayload>();
  @Output() removeMember = new EventEmitter<string>();

  searchTerm = '';
  selectedRole: ProjectRole = 'MEMBER';

  onSearchInput(): void {
    this.searchUser.emit(this.searchTerm);
  }

  onAddUser(userId: string): void {
    this.addMember.emit({
      userId,
      role: this.selectedRole,
    });
  }

  onRemoveMember(userId: string): void {
    this.removeMember.emit(userId);
  }

  isAlreadyMember(userId: string): boolean {
    return this.members.some((m) => m.userId === userId);
  }

  onClose(): void {
    this.close.emit();
  }
}
