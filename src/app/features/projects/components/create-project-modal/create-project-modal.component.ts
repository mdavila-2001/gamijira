import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CreateProjectPayload, Project } from '../../../../core/models/project.model';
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
export class CreateProjectModalComponent implements OnInit {
  private readonly fb = inject(FormBuilder);

  @Input() isSubmitting = false;
  @Input() error: string | null = null;
  /** Si se define, el modal funciona en modo edición. */
  @Input() project: Project | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() create = new EventEmitter<CreateProjectPayload>();
  @Output() update = new EventEmitter<CreateProjectPayload>();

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

  ngOnInit(): void {
    if (this.project) {
      this.projectForm.patchValue({
        name: this.project.name,
        description: this.project.description ?? '',
      });
    }
  }

  get isEditMode(): boolean {
    return this.project !== null;
  }

  onClose(): void {
    this.close.emit();
  }

  onSubmit(): void {
    if (this.projectForm.invalid || this.isSubmitting) {
      this.projectForm.markAllAsTouched();
      return;
    }

    const { name, description } = this.projectForm.getRawValue();
    const payload: CreateProjectPayload = {
      name: name.trim(),
      description: description?.trim() ? description.trim() : undefined,
    };
    if (this.isEditMode) {
      this.update.emit(payload);
    } else {
      this.create.emit(payload);
    }
  }
}
