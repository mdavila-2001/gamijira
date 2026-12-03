import { CoinTransactionType, WalletMovement } from '../../core/models/wallet.model';

export interface LedgerRow {
  id: string;
  /** Fecha y hora UTC, `YYYY-MM-DD HH:mm`, para que el libro se lea igual en cualquier zona. */
  date: string;
  movement: string;
  kind: 'Ingreso' | 'Gasto';
  amount: number;
  balanceAfter: number;
}

const BASE_LABELS: Readonly<Record<CoinTransactionType, string>> = {
  EARN_TASK: 'Tarea completada',
  EARN_QUEST: 'Misión del día',
  EARN_BOSS: 'Cofre del Boss',
  EARN_FOCUS: 'Enfoque completado',
  SPEND_SHOP: 'Compra en la tienda',
  CONTRACT_STAKE: 'Apuesta del pacto de enfoque',
  CONTRACT_PAYOUT: 'Pago del pacto de enfoque',
  ADMIN_ADJUST: 'Ajuste del administrador',
};

/** «Compra en la tienda · Congelador de racha»: el tipo y, si se sabe, qué fue exactamente. */
export const movementLabel = (type: CoinTransactionType, label: string | null): string =>
  label ? `${BASE_LABELS[type]} · ${label}` : BASE_LABELS[type];

export const ledgerRow = (m: WalletMovement): LedgerRow => ({
  id: m.id,
  date: m.createdAt.replace('T', ' ').substring(0, 16),
  movement: movementLabel(m.type, m.label),
  kind: m.amount >= 0 ? 'Ingreso' : 'Gasto',
  amount: m.amount,
  balanceAfter: m.balanceAfter,
});

/** `+25` o `−80` (con el signo menos tipográfico), listo para mostrar. */
export const signedAmount = (amount: number): string => `${amount >= 0 ? '+' : '−'}${Math.abs(amount)}`;
