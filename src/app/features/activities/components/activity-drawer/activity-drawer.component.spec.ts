import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import {
  CreateActivityPayload,
  UpdateActivityPayload,
} from '../../../../core/models/activity.model';
import { ActivityDrawerComponent } from './activity-drawer.component';

describe('ActivityDrawerComponent', () => {
  let component: ActivityDrawerComponent;
  let fixture: ComponentFixture<ActivityDrawerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActivityDrawerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ActivityDrawerComponent);
    component = fixture.componentInstance;
    component.projectId = 'proj-999';
    component.isOpen = true;
    fixture.detectChanges();
  });

  it('Given ONCE activity type and empty dueDate, When form is checked, Then form is invalid', () => {
    component.activityForm.patchValue({
      title: 'Fix Bug #101',
      activityType: 'ONCE',
      dueDate: '',
    });

    expect(component.activityForm.valid).toBe(false);
    expect(component.activityForm.get('dueDate')?.hasError('required')).toBe(true);
  });

  it('Given RECURRING activity type, When dueDate is empty, Then dueDate is NOT required and form is valid', () => {
    component.activityForm.patchValue({
      title: 'Daily Exercises',
      activityType: 'RECURRING',
      recurrenceFreq: 'DAILY',
      dueDate: '',
      xpReward: 50,
    });

    expect(component.activityForm.valid).toBe(true);
    expect(component.activityForm.get('dueDate')?.hasError('required')).toBeFalsy();
  });

  it('Given a non-admin user, When submitted, Then payload does not include xpReward', () => {
    let emittedPayload: CreateActivityPayload | null = null;
    component.submitActivity.subscribe((p) => (emittedPayload = p));

    component.activityForm.patchValue({
      title: 'Sin XP',
      activityType: 'ONCE',
      dueDate: '2026-11-05',
      xpReward: 500,
    });
    component.onSubmit();

    expect(emittedPayload).not.toBeNull();
    expect(emittedPayload!.xpReward).toBeUndefined();
  });

  it('Given valid form, When submitted, Then submitActivity emits CreateActivityPayload', () => {
    component.canSetXp = true;
    let emittedPayload: CreateActivityPayload | null = null;
    component.submitActivity.subscribe((p) => (emittedPayload = p));

    component.activityForm.patchValue({
      title: 'Deploy to Staging',
      description: 'Prepare staging environment',
      activityType: 'ONCE',
      dueDate: '2026-11-05',
      xpReward: 100,
      assignedTo: 'user-7',
    });

    component.onSubmit();

    expect(emittedPayload).toEqual({
      projectId: 'proj-999',
      title: 'Deploy to Staging',
      description: 'Prepare staging environment',
      activityType: 'ONCE',
      dueDate: '2026-11-05',
      xpReward: 100,
      assignedTo: 'user-7',
    });
  });

  it('Given Escape keypress, When not submitting, Then close event is emitted', () => {
    let closed = false;
    component.close.subscribe(() => (closed = true));

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(closed).toBe(true);
  });

  it('Given RECURRING activity with WEEKLY frequency, When days are toggled and submitted, Then recurrencePattern includes sorted days', () => {
    let emittedPayload: CreateActivityPayload | null = null;
    component.submitActivity.subscribe((p) => (emittedPayload = p));

    component.activityForm.patchValue({
      title: 'Weekly Retro',
      activityType: 'RECURRING',
      recurrenceFreq: 'WEEKLY',
      xpReward: 75,
    });

    component.toggleDay(5);
    component.toggleDay(3);

    component.onSubmit();

    expect(emittedPayload).toEqual({
      projectId: 'proj-999',
      title: 'Weekly Retro',
      description: undefined,
      activityType: 'RECURRING',
      recurrencePattern: {
        freq: 'WEEKLY',
        days: [1, 3, 5],
      },
      assignedTo: null,
    });
  });

  it('Given activity input, When opened in edit mode and submitted, Then pre-fills form and emits updateActivity', () => {
    let emittedUpdate: { activityId: string; payload: UpdateActivityPayload } | null = null;
    let emittedCreate = false;
    component.updateActivity.subscribe((e) => (emittedUpdate = e));
    component.submitActivity.subscribe(() => (emittedCreate = true));

    fixture.componentRef.setInput('isOpen', false);
    fixture.detectChanges();
    fixture.componentRef.setInput('activity', {
      activityId: 'act-edit-1',
      projectId: 'proj-999',
      title: 'Original Title',
      description: 'Original Desc',
      activityType: 'RECURRING',
      recurrencePattern: { freq: 'WEEKLY', days: [2, 4] },
      dueDate: null,
      xpReward: 75,
      assignedTo: 'user-7',
    });
    fixture.componentRef.setInput('isOpen', true);
    fixture.detectChanges();

    expect(component.isEditMode).toBe(true);
    expect(component.activityForm.get('title')?.value).toBe('Original Title');
    expect(component.selectedDays).toEqual([2, 4]);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Editar Actividad');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Guardar Cambios');

    component.activityForm.patchValue({ title: 'Updated Title' });
    component.onSubmit();

    expect(emittedCreate).toBe(false);
    expect(emittedUpdate).toEqual({
      activityId: 'act-edit-1',
      payload: {
        title: 'Updated Title',
        description: 'Original Desc',
        activityType: 'RECURRING',
        recurrencePattern: { freq: 'WEEKLY', days: [2, 4] },
        dueDate: null,
        assignedTo: 'user-7',
      },
    });
  });
});

