import { describe, expect, it } from 'vitest';
import { WalletMovement } from '../../core/models/wallet.model';
import { ledgerRow, movementLabel, signedAmount } from './profile.utils';

const tx = (over: Partial<WalletMovement> = {}): WalletMovement => ({
  id: 't1', amount: 25, type: 'EARN_TASK', referenceId: 'r1', balanceAfter: 125, createdAt: '2026-12-02T17:05:30.000Z', label: 'Estudiar Angular', ...over,
});

describe('profile.utils', () => {
  it('movementLabel une el tipo con el origen cuando se sabe', () => {
    expect(movementLabel('EARN_TASK', 'Estudiar Angular')).toBe('Tarea completada · Estudiar Angular');
    expect(movementLabel('SPEND_SHOP', 'Congelador de racha')).toBe('Compra en la tienda · Congelador de racha');
    expect(movementLabel('EARN_BOSS', null)).toBe('Cofre del Boss');
    expect(movementLabel('EARN_QUEST', null)).toBe('Misión del día');
    expect(movementLabel('EARN_FOCUS', null)).toBe('Enfoque completado');
    expect(movementLabel('ADMIN_ADJUST', null)).toBe('Ajuste del administrador');
  });
  it('ledgerRow: fecha UTC sin segundos, tipo por el signo y el saldo tal cual', () => {
    expect(ledgerRow(tx())).toEqual({ id: 't1', date: '2026-12-02 17:05', movement: 'Tarea completada · Estudiar Angular', kind: 'Ingreso', amount: 25, balanceAfter: 125 });
    expect(ledgerRow(tx({ amount: -80, type: 'SPEND_SHOP', label: 'Congelador de racha', balanceAfter: 45 }))).toMatchObject({ kind: 'Gasto', amount: -80, balanceAfter: 45 });
  });
  it('signedAmount: más explícito para ingresos y signo menos tipográfico para gastos', () => {
    expect(signedAmount(25)).toBe('+25');
    expect(signedAmount(-80)).toBe('−80');
    expect(signedAmount(0)).toBe('+0');
  });
});
