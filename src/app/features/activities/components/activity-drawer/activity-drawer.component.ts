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
  EditableActivity,
  RecurrenceFrequency,
  UpdateActivityPayload,
} from '../../../../core/models/activity.model';
import { todayUtc } from '../../../../core/utils/date.utils';
import { ButtonComponent } from '../../../../shared/components/atoms/button/button.component';
import { DrawerComponent } from '../../../../shared/components/organisms/drawer/drawer.component';

export interface WeekDayOption {
  value: number;
  label: string;
  full: string;
}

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
  @Input() canSetXp = false;
  @Input() activity: EditableActivity | null = null;

  @Output() close = new EventEmitter<void>();
  @Output() submitActivity = new EventEmitter<CreateActivityPayload>();
  @Output() updateActivity = new EventEmitter<{
    activityId: string;
    payload: UpdateActivityPayload;
  }>();

  readonly weekDays: WeekDayOption[] = [
    { value: 1, label: 'L', full: 'Lunes' },
    { value: 2, label: 'M', full: 'Martes' },
    { value: 3, label: 'X', full: 'Miércoles' },
    { value: 4, label: 'J', full: 'Jueves' },
    { value: 5, label: 'V', full: 'Viernes' },
    { value: 6, label: 'S', full: 'Sábado' },
    { value: 7, label: 'D', full: 'Domingo' },
  ];

  selectedDays: number[] = [1];

  readonly activityForm: FormGroup = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(200)]],
    description: ['', [Validators.maxLength(2000)]],
    activityType: ['ONCE', [Validators.required]],
    recurrenceFreq: ['DAILY'],
    dueDate: [todayUtc(), [Validators.required]],
    xpReward: [50, [Validators.required, Validators.min(10), Validators.max(500)]],
    assignedTo: [null],
  });

  ngOnInit(): void {
    this.setupConditionalValidation();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isOpen'] && !this.isOpen) {
      this.resetForm();
      return;
    }
    if ((changes['isOpen'] || changes['activity']) && this.isOpen) {
      if (this.activity) {
        this.populateForm(this.activity);
      } else {
        this.resetForm();
      }
    }
  }

  get isEditMode(): boolean {
    return this.activity !== null;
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

  isDaySelected(day: number): boolean {
    return this.selectedDays.includes(day);
  }

  toggleDay(day: number): void {
    if (this.selectedDays.includes(day)) {
      this.selectedDays = this.selectedDays.filter((d) => d !== day);
    } else {
      this.selectedDays = [...this.selectedDays, day].sort((a, b) => a - b);
    }
  }

  get isWeeklyDaysInvalid(): boolean {
    return (
      this.activityForm.get('activityType')?.value === 'RECURRING' &&
      this.activityForm.get('recurrenceFreq')?.value === 'WEEKLY' &&
      this.selectedDays.length === 0
    );
  }

  onClose(): void {
    this.close.emit();
  }

  resetForm(): void {
    this.selectedDays = [1];
    this.activityForm.reset({
      title: '',
      description: '',
      activityType: 'ONCE',
      recurrenceFreq: 'DAILY',
      dueDate: todayUtc(),
      xpReward: 50,
      assignedTo: null,
    });
    const dueDateControl = this.activityForm.get('dueDate');
    dueDateControl?.setValidators([Validators.required]);
    dueDateControl?.updateValueAndValidity();
  }

  private populateForm(activity: EditableActivity): void {
    const days = activity.recurrencePattern?.days?.length
      ? [...activity.recurrencePattern.days].sort((a, b) => a - b)
      : [1];
    this.selectedDays = days;
    this.activityForm.reset({
      title: activity.title,
      description: activity.description ?? '',
      activityType: activity.activityType,
      recurrenceFreq: activity.recurrencePattern?.freq ?? 'DAILY',
      dueDate: activity.dueDate ?? todayUtc(),
      xpReward: activity.xpReward,
      assignedTo: activity.assignedTo ?? null,
    });
    const dueDateControl = this.activityForm.get('dueDate');
    if (activity.activityType === 'ONCE') {
      dueDateControl?.setValidators([Validators.required]);
    } else {
      dueDateControl?.clearValidators();
    }
    dueDateControl?.updateValueAndValidity();
  }

  onSubmit(): void {
    if (this.activityForm.invalid || this.isWeeklyDaysInvalid || this.isSubmitting) {
      this.activityForm.markAllAsTouched();
      return;
    }

    const val = this.activityForm.getRawValue();
    const type: ActivityType = val.activityType;

    if (this.isEditMode && this.activity) {
      const freq = val.recurrenceFreq as RecurrenceFrequency;
      const updatePayload: UpdateActivityPayload = {
        title: val.title.trim(),
        description: val.description?.trim() ? val.description.trim() : null,
        activityType: type,
        assignedTo: val.assignedTo || null,
        ...(this.canSetXp ? { xpReward: Number(val.xpReward) } : {}),
        ...(type === 'ONCE'
          ? { dueDate: val.dueDate || null, recurrencePattern: null }
          : {
              dueDate: null,
              recurrencePattern: {
                freq,
                ...(freq === 'WEEKLY'
                  ? { days: [...this.selectedDays].sort((a, b) => a - b) }
                  : {}),
              },
            }),
      };
      this.updateActivity.emit({
        activityId: this.activity.activityId,
        payload: updatePayload,
      });
      return;
    }

    const payload: CreateActivityPayload = {
      projectId: this.projectId,
      title: val.title.trim(),
      description: val.description?.trim() ? val.description.trim() : undefined,
      activityType: type,
      assignedTo: val.assignedTo || null,
    };

    if (this.canSetXp) {
      payload.xpReward = Number(val.xpReward);
    }

    if (type === 'ONCE') {
      payload.dueDate = val.dueDate || undefined;
    } else {
      const freq = val.recurrenceFreq as RecurrenceFrequency;
      payload.recurrencePattern = {
        freq,
        ...(freq === 'WEEKLY' ? { days: [...this.selectedDays].sort((a, b) => a - b) } : {}),
      };
    }

    this.submitActivity.emit(payload);
  }
}
