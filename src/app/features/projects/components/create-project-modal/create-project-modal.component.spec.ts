import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { CreateProjectPayload } from '../../../../core/models/project.model';
import { CreateProjectModalComponent } from './create-project-modal.component';

describe('CreateProjectModalComponent', () => {
  let component: CreateProjectModalComponent;
  let fixture: ComponentFixture<CreateProjectModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateProjectModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateProjectModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('Given modal open with empty name, When form validity is checked, Then valid is false and submit button is disabled', () => {
    expect(component.projectForm.valid).toBe(false);

    const submitBtn: HTMLButtonElement =
      fixture.nativeElement.querySelector('.btn-primary');
    expect(submitBtn.disabled).toBe(true);

    component.projectForm.controls['name'].setValue('Gamification');
    expect(component.projectForm.valid).toBe(true);
    fixture.detectChanges();

    expect(submitBtn.disabled).toBe(false);
  });

  it('Given valid name and description, When submitted, Then create event is emitted with trimmed payload', () => {
    let emittedPayload: CreateProjectPayload | null = null;
    component.create.subscribe((p) => (emittedPayload = p));

    component.projectForm.setValue({
      name: '  Project Alpha  ',
      description: '  A description  ',
    });

    component.onSubmit();

    expect(emittedPayload).toEqual({
      name: 'Project Alpha',
      description: 'A description',
    });
  });

  it('Given close button click, Then close event is emitted', () => {
    let closed = false;
    component.close.subscribe(() => (closed = true));

    const closeBtn: HTMLButtonElement =
      fixture.nativeElement.querySelector('.btn-close');
    closeBtn.click();

    expect(closed).toBe(true);
  });

  it('Given Escape keypress, When not submitting, Then close event is emitted', () => {
    let closed = false;
    component.close.subscribe(() => (closed = true));

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(closed).toBe(true);
  });
  it('Given a project input, When opened, Then the form is prefilled and submit emits update instead of create', () => {
    const edit = TestBed.createComponent(CreateProjectModalComponent);
    edit.componentInstance.project = {
      id: 'p1',
      name: 'Viejo',
      description: 'desc',
      ownerId: 'u1',
      myRole: 'OWNER',
      isArchived: false,
      membersCount: 1,
      createdAt: '2026-11-01T00:00:00Z',
    };
    edit.detectChanges();

    let updated: CreateProjectPayload | null = null;
    let created = false;
    edit.componentInstance.update.subscribe((p) => (updated = p));
    edit.componentInstance.create.subscribe(() => (created = true));

    expect(edit.componentInstance.projectForm.value).toEqual({ name: 'Viejo', description: 'desc' });

    edit.componentInstance.projectForm.patchValue({ name: ' Nuevo ' });
    edit.componentInstance.onSubmit();

    expect(updated).toEqual({ name: 'Nuevo', description: 'desc' });
    expect(created).toBe(false);
  });
});

