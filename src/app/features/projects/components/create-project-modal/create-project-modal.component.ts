import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  HostListener,
  inject,
  Input,
  Output,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CreateProjectPayload } from '../../../../core/models/project.model';

@Component({
  selector: 'app-create-project-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './create-project-modal.component.html',
  styleUrl: './create-project-modal.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateProjectModalComponent {
  private readonly fb = inject(FormBuilder);

  @Input() isSubmitting = false;
  @Input() error: string | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() create = new EventEmitter<CreateProjectPayload>();

  readonly projectForm: FormGroup = this.fb.group({
    name: [
      '',
      [
        Validators.required,
        Validators.maxLength(150),
        Validators.pattern(/^[a-zA-Z0-9_\-\s]+$/),
      ],
    ],
    description: ['', [Validators.maxLength(1000)]],
  });

  @HostListener('window:keydown.escape')
  onEscape(): void {
    if (!this.isSubmitting) {
      this.onClose();
    }
  }

  onClose(): void {
    this.close.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-backdrop')) {
      this.onClose();
    }
  }

  onSubmit(): void {
    if (this.projectForm.invalid || this.isSubmitting) {
      this.projectForm.markAllAsTouched();
      return;
    }

    const { name, description } = this.projectForm.getRawValue();
    this.create.emit({
      name: name.trim(),
      description: description?.trim() ? description.trim() : undefined,
    });
  }
}
