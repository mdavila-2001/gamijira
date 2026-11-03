import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { User } from '../../../../core/models/user.model';
import { NavbarComponent } from './navbar.component';

describe('NavbarComponent', () => {
  let component: NavbarComponent;
  let fixture: ComponentFixture<NavbarComponent>;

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
      imports: [NavbarComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(NavbarComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('user', mockUser);
    fixture.detectChanges();
  });

  it('Given user input, When rendered, Then user stats are displayed', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Carlos Gómez');
    expect(text).toContain('Nivel 2');
    expect(text).toContain('350 XP');
    expect(text).toContain('5d');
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

