import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { User } from '../../../../core/models/user.model';
import { NavbarComponent } from './navbar.component';

const baseUser: User = {
  id: 'u1',
  email: 'u1@test.local',
  username: 'u1',
  firstName: 'Una',
  middleName: null,
  paternalSurname: 'Prueba',
  maternalSurname: null,
  systemRole: 'USER',
  totalXp: 0,
  currentLevel: 1,
  currentStreak: 0,
};

function render(user: User): HTMLElement {
  TestBed.configureTestingModule({ imports: [NavbarComponent], providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(NavbarComponent);
  fixture.componentInstance.user = user;
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('NavbarComponent admin link', () => {
  it('shows only admin link and hides player links and stats for SUPER_ADMIN', () => {
    const admin = render({ ...baseUser, systemRole: 'SUPER_ADMIN' });
    expect(admin.querySelector('[data-testid="nav-admin"]')).not.toBeNull();
    expect(admin.querySelector('[data-testid="nav-projects"]')).toBeNull();
    expect(admin.querySelector('[data-testid="nav-daily"]')).toBeNull();
    expect(admin.querySelector('.user-stats')).toBeNull();

    TestBed.resetTestingModule();
    const regular = render(baseUser);
    expect(regular.querySelector('[data-testid="nav-admin"]')).toBeNull();
    expect(regular.querySelector('[data-testid="nav-projects"]')).not.toBeNull();
    expect(regular.querySelector('[data-testid="nav-daily"]')).not.toBeNull();
    expect(regular.querySelector('.user-stats')).not.toBeNull();
  });
});
