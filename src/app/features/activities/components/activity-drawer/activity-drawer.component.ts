import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  HostListener,
  inject,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  ActivityType,
  CreateActivityPayload,
  RecurrenceFrequency,
} from '../../../../core/models/activity.model';
import { ButtonComponent } from '../../../../shared/components/atoms/button/button.component';
import { DrawerComponent } from '../../../../shared/components/organisms/drawer/drawer.component';

@Component({
  selector: 'app-activity-drawer',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DrawerComponent, ButtonComponent],
  templateUrl: './activity-drawer.component.html',
  styleUrl: './activity-drawer.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActivityDrawerComponent implements OnInit, OnChanges {
  private readonly fb = inject(FormBuilder);

  @Input() isOpen = false;
  @Input() isSubmitting = false;
  @Input() projectMembers: Array<{ id: string; username: string }> = [];
  @Input({ required: true }) projectId!: string;

  @Output() close = new EventEmitter<void>();
  @Output() submitActivity = new EventEmitter<CreateActivityPayload>();

  readonly activityForm: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(200)]],
    description: ['', [Validators.maxLength(2000)]],
    activityType: ['ONCE', [Validators.required]],
    recurrenceFreq: ['DAILY'],
    dueDate: ['', [Validators.required]],
    xpReward: [50, [Validators.required, Validators.min(10), Validators.max(500)]],
    assignedTo: [null],
  });

  ngOnInit(): void {
    this.setupConditionalValidation();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isOpen'] && !this.isOpen) {
      this.resetForm();
    }
  }

  @HostListener('window:keydown.escape')
  onEscape(): void {
    if (this.isOpen && !this.isSubmitting) {
      this.onClose();
    }
  }

  private setupConditionalValidation(): void {
    this.activityForm.get('activityType')?.valueChanges.subscribe((type: ActivityType) => {
      const dueDateControl = this.activityForm.get('dueDate');
      if (type === 'ONCE') {
        dueDateControl?.setValidators([Validators.required]);
      } else {
        dueDateControl?.clearValidators();
      }
      dueDateControl?.updateValueAndValidity();
    });
  }

  onClose(): void {
    this.close.emit();
  }

  resetForm(): void {
    this.activityForm.reset({
      title: '',
      description: '',
      activityType: 'ONCE',
      recurrenceFreq: 'DAILY',
      dueDate: '',
      xpReward: 50,
      assignedTo: null,
    });
    const dueDateControl = this.activityForm.get('dueDate');
    dueDateControl?.setValidators([Validators.required]);
    dueDateControl?.updateValueAndValidity();
  }

  onSubmit(): void {
    if (this.activityForm.invalid || this.isSubmitting) {
      this.activityForm.markAllAsTouched();
      return;
    }

    const val = this.activityForm.getRawValue();
    const type: ActivityType = val.activityType;

    const payload: CreateActivityPayload = {
      projectId: this.projectId,
      title: val.title.trim(),
      description: val.description?.trim() ? val.description.trim() : undefined,
      activityType: type,
      xpReward: Number(val.xpReward),
      assignedTo: val.assignedTo || null,
    };

    if (type === 'ONCE') {
      payload.dueDate = val.dueDate || undefined;
    } else {
      payload.recurrencePattern = {
        freq: val.recurrenceFreq as RecurrenceFrequency,
      };
    }

    this.submitActivity.emit(payload);
  }
}
