import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminUser } from '../../../../core/models/admin.model';
import { selectUser } from '../../../auth/state/auth.feature';
import { AdminPageActions } from '../../state/admin.actions';
import { AdminUsersComponent } from './admin-users.component';

describe('AdminUsersComponent', () => {
  // Los selectores fijados con provideMockStore son globales: sin esto se filtran a otros archivos de pruebas.
  afterEach(() => {
    selectUser.clearResult();
  });

  let component: AdminUsersComponent;
  let store: MockStore;

  const other: AdminUser = {
    id: 'u2',
    email: 'u2@test.local',
    username: 'u2',
    firstName: 'Otra',
    paternalSurname: 'Persona',
    systemRole: 'USER',
    totalXp: 0,
    currentLevel: 1,
    currentStreak: 0,
    isActive: true,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AdminUsersComponent],
      providers: [provideMockStore({ selectors: [{ selector: selectUser, value: { id: 'me' } }] })],
    });
    store = TestBed.inject(MockStore);
    vi.spyOn(store, 'dispatch');
    component = TestBed.createComponent(AdminUsersComponent).componentInstance;
  });

  it('only allows a non-zero integer delta with a reason of at least 3 characters', () => {
    component.delta.set('');
    component.reason.set('Bono');
    expect(component.canApply()).toBe(false);

    component.delta.set('0');
    expect(component.canApply()).toBe(false);

    component.delta.set('1.5');
    expect(component.canApply()).toBe(false);

    component.delta.set('20000');
    expect(component.canApply()).toBe(false);

    component.delta.set('-50');
    component.reason.set('ab');
    expect(component.canApply()).toBe(false);

    component.reason.set('Corrección');
    expect(component.canApply()).toBe(true);
  });

  it('apply dispatches the adjustment with a numeric delta and closes the form', () => {
    component.openAdjust('u2');
    component.delta.set('75');
    component.reason.set('  Bono por entrega  ');

    component.apply('u2');

    expect(store.dispatch).toHaveBeenCalledWith(
      AdminPageActions.adjustXp({ userId: 'u2', delta: 75, reason: 'Bono por entrega' })
    );
    expect(component.adjustingId()).toBeNull();
  });

  it('does not dispatch when the form is invalid', () => {
    component.delta.set('0');
    component.reason.set('Bono');
    component.apply('u2');
    expect(store.dispatch).not.toHaveBeenCalled();
  });

  it('toggleRole asks for confirmation and promotes or demotes accordingly', () => {
    const confirm = vi.spyOn(window, 'confirm');

    confirm.mockReturnValue(false);
    component.toggleRole(other);
    expect(store.dispatch).not.toHaveBeenCalled();

    confirm.mockReturnValue(true);
    component.toggleRole(other);
    expect(store.dispatch).toHaveBeenCalledWith(
      AdminPageActions.setRole({ userId: 'u2', systemRole: 'SUPER_ADMIN' })
    );

    component.toggleRole({ ...other, systemRole: 'SUPER_ADMIN' });
    expect(store.dispatch).toHaveBeenCalledWith(
      AdminPageActions.setRole({ userId: 'u2', systemRole: 'USER' })
    );
  });
});
