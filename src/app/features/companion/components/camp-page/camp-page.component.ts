import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { ButtonComponent } from '../../../../shared/components/atoms/button/button.component';
import { CompanionAvatarComponent } from '../../../../shared/components/atoms/companion-avatar/companion-avatar.component';
import { IconComponent } from '../../../../shared/components/atoms/icon/icon.component';
import { AlertComponent } from '../../../../shared/components/molecules/alert/alert.component';
import { CompanionPageActions } from '../../state/companion.actions';
import {
  selectCompanionError,
  selectConfirmingRest,
  selectDailyWrapUp,
  selectScheduling,
} from '../../state/companion.feature';

/** Cierre de jornada: un resumen sereno del día y, si hay pase, programar el descanso de mañana. */
@Component({
  selector: 'app-camp-page',
  standalone: true,
  imports: [ButtonComponent, CompanionAvatarComponent, IconComponent, AlertComponent, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="camp" data-testid="camp-page">
      <section class="column">
        <app-companion-avatar mood="RESTING" [size]="120" />
        <h1 class="title">Cierre de jornada</h1>

        @if (error()) {
          <app-alert variant="error" [dismissible]="true" (dismiss)="dismissError()">{{ error() }}</app-alert>
        }

        @if (wrap(); as w) {
          <dl class="summary num" data-testid="camp-summary">
            <div><dt>Actividades completadas</dt><dd data-testid="camp-completed">{{ w.completedToday }}</dd></div>
            <div><dt>XP ganado</dt><dd data-testid="camp-xp">{{ w.xpEarnedToday }}</dd></div>
            <div><dt>Monedas ganadas</dt><dd data-testid="camp-coins">{{ w.coinsEarnedToday }}</dd></div>
            <div>
              <dt>Racha</dt>
              <dd [class.ok]="w.streakProtected" data-testid="camp-streak">
                <app-icon [name]="w.streakProtected ? 'shield-check' : 'shield'" [size]="14" />
                {{ w.streakProtected ? 'Protegida' : 'Aún sin proteger hoy' }}
              </dd>
            </div>
            <div><dt>Pases de descanso</dt><dd data-testid="camp-passes">{{ w.restDayAvailableCount }}</dd></div>
          </dl>

          <div class="rest" data-testid="camp-rest">
            @if (w.restDayActiveTomorrow) {
              <p class="ok-line"><app-icon name="check-circle" [size]="16" /> Descanso programado para mañana. Tu racha sigue a salvo.</p>
            } @else if (w.restDayAvailableCount > 0) {
              @if (confirming()) {
                <div class="actions">
                  <app-button variant="primary" size="md" [disabled]="scheduling()" (clicked)="confirmRest()">Confirmar descanso mañana</app-button>
                  <app-button variant="ghost" size="md" (clicked)="cancelRest()">Cancelar</app-button>
                </div>
              } @else {
                <app-button variant="secondary" size="md" (clicked)="askRest()" data-testid="camp-schedule">
                  <app-icon name="moon" [size]="14" /> Programar descanso mañana · usa 1 pase
                </app-button>
              }
            } @else {
              <p class="note">Sin pases de descanso. Un pase te deja descansar un día sin perder la racha.</p>
              <a class="link" routerLink="/shop" data-testid="camp-shop">Ver la tienda</a>
            }
          </div>
        } @else {
          <p class="note" role="status">Preparando el resumen…</p>
        }

        <app-button variant="ghost" size="md" (clicked)="leave()">Volver al trabajo</app-button>
      </section>
    </main>
  `,
  styles: [
    `
      .camp { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: var(--space-5); background: var(--bg-canvas); }
      .column { display: flex; flex-direction: column; align-items: center; gap: var(--space-4); width: 100%; max-width: 420px; text-align: center; }
      .title { margin: 0; font-size: var(--text-xl); font-weight: 600; color: var(--text-primary); }
      .summary { width: 100%; margin: 0; border: 1px solid var(--border-default); border-radius: var(--radius-lg); background: var(--bg-surface); text-align: left; }
      .summary div { display: flex; justify-content: space-between; align-items: center; gap: var(--space-3); min-height: 44px; padding: 0 var(--space-4); }
      .summary div + div { border-top: 1px solid var(--border-subtle); }
      .summary dt { font-size: var(--text-sm); color: var(--text-secondary); }
      .summary dd { margin: 0; display: inline-flex; align-items: center; gap: var(--space-1); font-size: var(--text-sm); color: var(--text-primary); }
      .summary dd.ok { color: var(--success); }
      .rest { width: 100%; display: flex; flex-direction: column; align-items: center; gap: var(--space-2); }
      .ok-line { margin: 0; display: inline-flex; align-items: center; gap: var(--space-2); font-size: var(--text-sm); color: var(--success); }
      .note { margin: 0; font-size: var(--text-sm); color: var(--text-secondary); }
      .link { font-size: var(--text-sm); color: var(--accent-text); }
      .actions { display: flex; gap: var(--space-2); flex-wrap: wrap; justify-content: center; }
    `,
  ],
})
export class CampPageComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly router = inject(Router);

  protected readonly wrap = toSignal(this.store.select(selectDailyWrapUp), { initialValue: null });
  protected readonly confirming = toSignal(this.store.select(selectConfirmingRest), { initialValue: false });
  protected readonly scheduling = toSignal(this.store.select(selectScheduling), { initialValue: false });
  protected readonly error = toSignal(this.store.select(selectCompanionError), { initialValue: null });

  ngOnInit(): void {
    this.store.dispatch(CompanionPageActions.load());
  }

  askRest(): void { this.store.dispatch(CompanionPageActions.askRestDay()); }
  cancelRest(): void { this.store.dispatch(CompanionPageActions.cancelRestDay()); }
  confirmRest(): void { this.store.dispatch(CompanionPageActions.confirmRestDay()); }
  dismissError(): void { this.store.dispatch(CompanionPageActions.dismissError()); }
  leave(): void { void this.router.navigate(['/my-activities']); }
}
