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
});
