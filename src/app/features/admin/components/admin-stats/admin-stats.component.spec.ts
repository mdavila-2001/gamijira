import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { AdminStats } from '../../../../core/models/admin.model';
import { selectStats } from '../../state/admin.feature';
import { AdminStatsComponent } from './admin-stats.component';

const mockStats: AdminStats = {
  totalUsers: 12,
  activeUsers: 10,
  superAdmins: 1,
  totalProjects: 5,
  activeProjects: 4,
  totalActivities: 20,
  onceActivities: 12,
  recurringActivities: 8,
  totalCompletions: 48,
  completionsLast7Days: 14,
  totalXpAwarded: 3200,
  averageLevel: 3.2,
  maxStreak: 9,
  topUsers: [
    {
      id: 'u1',
      username: 'ana',
      firstName: 'Ana',
      paternalSurname: 'López',
      totalXp: 900,
      currentLevel: 5,
      currentStreak: 9,
    },
  ],
  topProjects: [
    {
      id: 'p1',
      name: 'GamiJira Core',
      totalActivities: 10,
      completedLogs: 30,
    },
  ],
};

describe('AdminStatsComponent', () => {
  // Los selectores fijados con provideMockStore son globales: sin esto se filtran a otros archivos de pruebas.
  afterEach(() => {
    selectStats.clearResult();
  });

  it('renders platform KPIs, top users, and top projects', () => {
    TestBed.configureTestingModule({
      imports: [AdminStatsComponent],
      providers: [provideMockStore({ selectors: [{ selector: selectStats, value: mockStats }] })],
    });

    const fixture = TestBed.createComponent(AdminStatsComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('[data-testid="admin-stats-kpis"]')?.textContent).toContain('3200 XP');
    expect(el.querySelector('[data-testid="admin-stats-kpis"]')?.textContent).toContain('10 / 12');
    expect(el.querySelector('[data-testid="admin-stats-top-users"]')?.textContent).toContain('Ana López');
    expect(el.querySelector('[data-testid="admin-stats-top-projects"]')?.textContent).toContain('GamiJira Core');
  });
});
