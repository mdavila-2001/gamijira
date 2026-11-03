import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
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
import { ButtonComponent } from '../../../../shared/components/atoms/button/button.component';
import { AlertComponent } from '../../../../shared/components/molecules/alert/alert.component';
import { ModalComponent } from '../../../../shared/components/organisms/modal/modal.component';

@Component({
  selector: 'app-create-project-modal',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ModalComponent,
    AlertComponent,
    ButtonComponent,
  ],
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

  onClose(): void {
    this.close.emit();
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
