import { createActionGroup, props } from '@ngrx/store';

export const EconomyApiActions = createActionGroup({
  source: 'Economy API',
  events: {
    'Load Wallet Success': props<{ coinBalance: number }>(),
    'Load Wallet Failure': props<{ error: string }>(),
    /** El saldo cambió por una acción del propio usuario (por ejemplo, completar una tarea). */
    'Balance Changed': props<{ coinBalance: number }>(),
  },
});
