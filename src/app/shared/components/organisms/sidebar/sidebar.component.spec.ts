import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { User } from '../../../../core/models/user.model';
import { SidebarComponent } from './sidebar.component';

describe('SidebarComponent', () => {
  let component: SidebarComponent;
  let fixture: ComponentFixture<SidebarComponent>;

  const mockUser: User = {
    id: 'user-1',
    email: 'user@example.com',
    username: 'testuser',
    firstName: 'Carlos',
    middleName: null,
    paternalSurname: 'Gómez',
    maternalSurname: null,
    systemRole: 'USER',
    totalXp: 350,
    currentLevel: 2,
    currentStreak: 5,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(SidebarComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('user', mockUser);
    fixture.componentRef.setInput('xp', {
      level: 2,
      progress: { currentFloorXp: 100, nextLevelXp: 400, percentage: 83 },
    });
    fixture.componentRef.setInput('coinBalance', 95);
    fixture.detectChanges();
  });

  it('Given regular user input, When rendered, Then player navigation and user stats are displayed', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Carlos Gómez');
    expect(el.textContent).toContain('Nivel 2 · 350 XP');
    expect(el.textContent).toContain('5d');
    expect(el.querySelector('.coin-amount')?.textContent?.trim()).toBe('95');
    expect(el.querySelector('[data-testid="nav-projects"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="nav-daily"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="nav-admin"]')).toBeNull();
    expect(el.querySelector('.user-stats')).not.toBeNull();
  });

  it('Given SUPER_ADMIN user, When rendered, Then admin links are displayed and player stats are hidden', () => {
    fixture.componentRef.setInput('user', { ...mockUser, systemRole: 'SUPER_ADMIN' });
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[data-testid="nav-admin"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="admin-tab-stats"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="admin-tab-users"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="admin-tab-activities"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="admin-tab-rules"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="nav-projects"]')).toBeNull();
    expect(el.querySelector('[data-testid="nav-daily"]')).toBeNull();
    expect(el.querySelector('.user-stats')).toBeNull();
  });

  it('Given logout button, When clicked, Then logout event is emitted', () => {
    let loggedOut = false;
    component.logout.subscribe(() => (loggedOut = true));

    const logoutBtn: HTMLButtonElement =
      fixture.nativeElement.querySelector('app-button button');
    logoutBtn.click();

    expect(loggedOut).toBe(true);
  });
});
