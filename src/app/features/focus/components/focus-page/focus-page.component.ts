import { ChangeDetectionStrategy, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { ButtonComponent } from '../../../../shared/components/atoms/button/button.component';
import { CompanionAvatarComponent } from '../../../../shared/components/atoms/companion-avatar/companion-avatar.component';
import { AlertComponent } from '../../../../shared/components/molecules/alert/alert.component';
import { FocusPageActions } from '../../state/focus.actions';
import {
  selectConfirmingAbandon,
  selectFocusBusy,
  selectFocusCanComplete,
  selectFocusClock,
  selectFocusCompletion,
  selectFocusError,
  selectFocusProgress,
  selectFocusSession,
} from '../../state/focus.feature';

/** Pantalla completa de enfoque: fuera del menú y del tablero, a propósito, para proteger la concentración. */
@Component({
  selector: 'app-focus-page',
  standalone: true,
  imports: [ButtonComponent, CompanionAvatarComponent, AlertComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="focus" data-testid="focus-page">
      @if (error()) {
        <app-alert variant="error" [dismissible]="true" (dismiss)="dismissError()">{{ error() }}</app-alert>
      }

      @if (completion(); as done) {
        <section class="center" aria-live="polite" data-testid="focus-done">
          <app-companion-avatar mood="HAPPY" [size]="120" />
          <h1 class="title">Enfoque completado</h1>
          <p class="note num">
            @if (done.coinsEarned > 0) { Ganaste {{ done.coinsEarned }} monedas. } @else { El tope diario de monedas ya estaba alcanzado. }
          </p>
          <div class="actions">
            <app-button variant="primary" size="md" (clicked)="leave()">Volver al trabajo</app-button>
            <app-button variant="ghost" size="md" (clicked)="goCamp()" data-testid="focus-camp">Cerrar jornada</app-button>
          </div>
        </section>
      } @else if (session(); as s) {
        @if (s.status === 'ACTIVE') {
          <section class="center" aria-live="off">
            <app-companion-avatar mood="FOCUSED" [size]="120" />
            <h1 class="clock num" data-testid="focus-clock" role="timer" [attr.aria-label]="'Tiempo restante ' + clock()">{{ clock() }}</h1>
            <div class="bar" aria-hidden="true"><div class="fill" [style.transform]="'scaleX(' + progress() + ')'"></div></div>
            <p class="note">Bloque de {{ s.plannedMinutes }} minutos. Una sola cosa a la vez.</p>
            <div class="actions">
              <app-button variant="primary" size="md" [disabled]="!canComplete() || busy()" (clicked)="complete()" data-testid="focus-complete">
                Completar enfoque
              </app-button>
              @if (confirmingAbandon()) {
                <app-button variant="danger" size="md" [disabled]="busy()" (clicked)="confirmAbandon()">Confirmar abandono</app-button>
                <app-button variant="ghost" size="md" (clicked)="cancelAbandon()">Seguir</app-button>
              } @else {
                <app-button variant="ghost" size="md" (clicked)="askAbandon()" data-testid="focus-abandon">Abandonar</app-button>
              }
            </div>
          </section>
        } @else {
          <section class="center">
            <app-companion-avatar mood="CALM" [size]="120" />
            <h1 class="title">{{ s.status === 'ABANDONED' ? 'Enfoque abandonado' : 'Este enfoque ya terminó' }}</h1>
            <app-button variant="primary" size="md" (clicked)="leave()">Volver al trabajo</app-button>
          </section>
        }
      } @else if (!error()) {
        <p class="note" role="status">Cargando el enfoque…</p>
      } @else {
        <app-button variant="primary" size="md" (clicked)="leave()">Volver al trabajo</app-button>
      }
    </main>
  `,
  styles: [
    `
      .focus { min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--space-4); padding: var(--space-5); background: var(--bg-canvas); }
      .center { display: flex; flex-direction: column; align-items: center; gap: var(--space-4); text-align: center; max-width: 420px; width: 100%; }
      .clock { margin: 0; font-size: 56px; line-height: 1; font-weight: 600; color: var(--text-primary); font-variant-numeric: tabular-nums; }
      .title { margin: 0; font-size: var(--text-xl); font-weight: 600; color: var(--text-primary); }
      .note { margin: 0; font-size: var(--text-sm); color: var(--text-secondary); }
      .bar { width: 100%; height: 6px; border-radius: 999px; background: var(--bg-active); overflow: hidden; }
      .fill { height: 100%; width: 100%; background: var(--accent); transform-origin: left center; transition: transform 1s linear; }
      .actions { display: flex; gap: var(--space-2); flex-wrap: wrap; justify-content: center; }
    `,
  ],
})
export class FocusPageComponent implements OnInit, OnDestroy {
  private readonly store = inject(Store);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly session = toSignal(this.store.select(selectFocusSession), { initialValue: null });
  protected readonly clock = toSignal(this.store.select(selectFocusClock), { initialValue: '00:00' });
  protected readonly progress = toSignal(this.store.select(selectFocusProgress), { initialValue: 0 });
  protected readonly canComplete = toSignal(this.store.select(selectFocusCanComplete), { initialValue: false });
  protected readonly completion = toSignal(this.store.select(selectFocusCompletion), { initialValue: null });
  protected readonly busy = toSignal(this.store.select(selectFocusBusy), { initialValue: false });
  protected readonly error = toSignal(this.store.select(selectFocusError), { initialValue: null });
  protected readonly confirmingAbandon = toSignal(this.store.select(selectConfirmingAbandon), { initialValue: false });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.store.dispatch(FocusPageActions.enter({ id }));
  }

  ngOnDestroy(): void {
    this.store.dispatch(FocusPageActions.leave());
  }

  complete(): void { this.store.dispatch(FocusPageActions.complete()); }
  askAbandon(): void { this.store.dispatch(FocusPageActions.askAbandon()); }
  cancelAbandon(): void { this.store.dispatch(FocusPageActions.cancelAbandon()); }
  confirmAbandon(): void { this.store.dispatch(FocusPageActions.confirmAbandon()); }
  dismissError(): void { this.store.dispatch(FocusPageActions.dismissError()); }
  goCamp(): void { void this.router.navigate(['/focus/camp']); }
  leave(): void { void this.router.navigate(['/my-activities']); }
}
