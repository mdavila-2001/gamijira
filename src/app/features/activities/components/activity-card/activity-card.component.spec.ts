import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ActivityItem } from '../../../../core/models/activity.model';
import { ActivityCardComponent } from './activity-card.component';

describe('ActivityCardComponent', () => {
  let component: ActivityCardComponent;
  let fixture: ComponentFixture<ActivityCardComponent>;

  const pendingActivity: ActivityItem = {
    activityId: 'act-100',
    projectId: 'proj-1',
    title: 'Code Refactor',
    description: 'Clean up architecture',
    activityType: 'ONCE',
    xpReward: 50,
    executionDate: '2026-11-02',
    status: 'PENDING',
    xpEarned: 0,
    assignedUsername: 'john_doe',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActivityCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ActivityCardComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('activity', pendingActivity);
    fixture.detectChanges();
  });

  it('Given pending activity, When complete button is clicked, Then complete @Output emits activityId', () => {
    let emittedId: string | null = null;
    component.complete.subscribe((id) => (emittedId = id));

    const btn: HTMLElement =
      fixture.nativeElement.querySelector('.btn-complete button') ||
      fixture.nativeElement.querySelector('.btn-complete');
    btn.click();

    expect(emittedId).toBe('act-100');
  });

  it('Given pending activity, When checkbox button is clicked, Then complete @Output emits activityId', () => {
    let emittedId: string | null = null;
    component.complete.subscribe((id) => (emittedId = id));

    const checkboxBtn: HTMLElement =
      fixture.nativeElement.querySelector('.checkbox-btn button') ||
      fixture.nativeElement.querySelector('.checkbox-btn');
    checkboxBtn.click();

    expect(emittedId).toBe('act-100');
  });

  it('Given completed activity, When checkbox is clicked, Then nothing is emitted and title is struck through', () => {
    fixture.componentRef.setInput('activity', {
      ...pendingActivity,
      status: 'COMPLETED',
      xpEarned: 50,
    });
    fixture.detectChanges();

    let emitted = false;
    component.complete.subscribe(() => (emitted = true));

    const checkboxBtn: HTMLElement =
      fixture.nativeElement.querySelector('.checkbox-btn button') ||
      fixture.nativeElement.querySelector('.checkbox-btn');
    checkboxBtn.click();

    expect(emitted).toBe(false);

    const titleEl: HTMLElement =
      fixture.nativeElement.querySelector('.activity-title');
    expect(titleEl.classList.contains('strike')).toBe(true);
  });
  describe('typeLabel', () => {
    const labelFor = (patch: Partial<ActivityItem>): string => {
      fixture.componentRef.setInput('activity', { ...pendingActivity, ...patch });
      fixture.detectChanges();
      return component.typeLabel;
    };

    it('Given a ONCE activity, Then label is "Única"', () => {
      expect(labelFor({ activityType: 'ONCE' })).toBe('Única');
    });

    it('Given recurrence patterns from the API, Then each frequency has its own label', () => {
      expect(labelFor({ activityType: 'RECURRING', recurrencePattern: { freq: 'DAILY' } })).toBe('Recurrente: Diaria');
      expect(labelFor({ activityType: 'RECURRING', recurrencePattern: { freq: 'WEEKDAYS' } })).toBe('Recurrente: Lun-Vie');
      expect(labelFor({ activityType: 'RECURRING', recurrencePattern: { freq: 'WEEKLY', days: [1, 3] } })).toBe('Recurrente: Semanal');
    });
  });

  it('Given a completed activity without reward, Then the pill shows +0 XP and not the promised XP', () => {
    fixture.componentRef.setInput('activity', {
      ...pendingActivity,
      status: 'COMPLETED',
      xpReward: 50,
      xpEarned: 0,
    });
    fixture.detectChanges();

    const pill = (fixture.nativeElement as HTMLElement).querySelector('.xp-pill');
    expect(pill?.textContent?.replace(/\s+/g, ' ').trim()).toBe('+0 XP');
  });

  it('Given canEdit input, Then edit button is only rendered when true and emits edit', () => {
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('[data-testid="edit-activity"]')).toBeNull();

    fixture.componentRef.setInput('canEdit', true);
    fixture.detectChanges();

    let edited: ActivityItem | null = null;
    component.edit.subscribe((a) => (edited = a));

    const editBtn = root.querySelector('[data-testid="edit-activity"]') as HTMLButtonElement;
    expect(editBtn).not.toBeNull();
    editBtn.click();

    expect(edited).toEqual(pendingActivity);
  });
});
