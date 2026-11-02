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
});

