import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectXpView } from '../../../../core/state/gamification/gamification.selectors';
import { HeroAvatarComponent } from '../../../../shared/components/atoms/hero-avatar/hero-avatar.component';
import { selectCurrentAvatarLoadout } from '../../../avatar/state/avatar.selectors';
import { CompanionAvatarComponent } from '../../../../shared/components/atoms/companion-avatar/companion-avatar.component';
import { IconComponent } from '../../../../shared/components/atoms/icon/icon.component';
import { PageHeaderComponent } from '../../../../shared/components/molecules/page-header/page-header.component';
import { selectUser } from '../../../auth/state/auth.feature';
import { selectCompanionMood } from '../../../companion/state/companion.feature';
import { selectCoinBalance } from '../../../economy/state/economy.feature';
import { selectEquippedTitle } from '../../../shop/state/shop.feature';
import { signedAmount } from '../../profile.utils';
import { ProfilePageActions } from '../../state/profile.actions';
import {
  selectMasteries,
  selectProfileError,
  selectProfileLoaded,
  selectProfileLoading,
  selectWalletLedger,
} from '../../state/profile.feature';

/** Ficha de personaje y libro contable: el progreso del juego y de dónde sale cada moneda. */
@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [PageHeaderComponent, HeroAvatarComponent, CompanionAvatarComponent, IconComponent, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="profile">
      <app-page-header title="Ficha y libro contable" />
      <main class="body">
        <div class="grid">
          <aside class="sheet pixel-frame" data-testid="profile-sheet" aria-label="Ficha del personaje">
            <div class="avatars">
              <app-hero-avatar [loadout]="avatar()" [size]="120" [name]="user()?.firstName ?? ''" data-testid="profile-avatar" />
              <app-companion-avatar [mood]="mood()" [size]="64" />
            </div>
            @if (user(); as u) {
              <h2 class="name" data-testid="profile-name">{{ u.firstName }} {{ u.paternalSurname }}</h2>
            }
            @if (title()) { <p class="title" data-testid="profile-title">{{ title() }}</p> }
            <dl class="facts num">
              <div><dt>Nivel</dt><dd data-testid="profile-level">{{ xp()?.level ?? 1 }}</dd></div>
              <div><dt>XP</dt><dd>{{ user()?.totalXp ?? 0 }} / {{ xp()?.progress?.nextLevelXp ?? 100 }}</dd></div>
              <div><dt>Racha</dt><dd><app-icon name="flame" [size]="14" /> {{ user()?.currentStreak ?? 0 }} días</dd></div>
              <div><dt>Monedas</dt><dd class="coin" data-testid="profile-coins"><app-icon name="coins" [size]="14" /> {{ coins() }}</dd></div>
            </dl>
            <a class="shop-link pixel-frame" routerLink="/shop" data-testid="profile-shop">
              <app-icon name="shopping-bag" [size]="14" /> Ir a la tienda
            </a>
          </aside>

          <div class="content">
            @if (loading() && !loaded()) {
              <p class="note" role="status" data-testid="profile-loading">Cargando tu ficha…</p>
            } @else if (error() && !loaded()) {
              <div class="note" data-testid="profile-error">
                <p>{{ error() }}</p>
                <button type="button" class="retry" (click)="enter()">Reintentar</button>
              </div>
            } @else {
              <section class="block pixel-frame" aria-label="Maestrías" data-testid="profile-masteries">
                <h2 class="h2">Maestrías</h2>
                <ul class="masteries" role="list">
                  @for (m of masteries(); track m.key) {
                    <li class="mastery" [attr.data-testid]="'mastery-' + m.key">
                      <div class="mastery-head">
                        <span class="mastery-name">{{ m.label }}</span>
                        <span class="mastery-num num">{{ m.count }} {{ m.count === 1 ? 'tarea' : 'tareas' }} · Nivel {{ m.level }}</span>
                      </div>
                      <div class="bar pixel-segments" role="progressbar" [attr.aria-label]="'Avance de ' + m.label" [attr.aria-valuenow]="m.progressPercent" aria-valuemin="0" aria-valuemax="100">
                        <div class="fill" [style.transform]="'scaleX(' + m.progressPercent / 100 + ')'"></div>
                      </div>
                      <span class="mastery-next num">{{ m.nextAt === null ? 'Nivel máximo' : 'Siguiente nivel a las ' + m.nextAt + ' tareas' }}</span>
                    </li>
                  }
                </ul>
              </section>

              <section class="block pixel-frame" aria-label="Libro contable de monedas" data-testid="profile-ledger">
                <h2 class="h2">Libro contable</h2>
                @if (ledger().length === 0) {
                  <p class="note" data-testid="ledger-empty">Aún no hay movimientos. Completa una tarea y la primera moneda aparecerá aquí con su origen.</p>
                } @else {
                  <div class="table-wrap">
                    <table class="table num">
                      <thead>
                        <tr><th scope="col">Fecha</th><th scope="col">Movimiento</th><th scope="col">Tipo</th><th scope="col" class="right">Monto</th><th scope="col" class="right">Saldo</th></tr>
                      </thead>
                      <tbody>
                        @for (r of ledger(); track r.id) {
                          <tr [attr.data-testid]="'ledger-row'">
                            <td class="muted"><span>{{ r.date.substring(0, 10) }}</span><span class="time"> {{ r.date.substring(11) }}</span></td>
                            <td class="wrap">{{ r.movement }}</td>
                            <td class="muted">{{ r.kind }}</td>
                            <td class="right" [class.in]="r.amount >= 0" [class.out]="r.amount < 0">{{ signed(r.amount) }}</td>
                            <td class="right">{{ r.balanceAfter }}</td>
                          </tr>
                        }
                      </tbody>
                    </table>
                  </div>
                  <p class="foot">Mostrando los últimos {{ ledger().length }} movimientos. El saldo siempre es la suma de todos.</p>
                }
              </section>
            }
          </div>
        </div>
      </main>
    </div>
  `,
  styles: [
    `
      .profile { display: flex; flex-direction: column; min-height: 100%; }
      .body { padding: var(--space-4) var(--space-5); max-width: var(--content-max-width); width: 100%; }
      .grid { display: grid; grid-template-columns: 280px minmax(0, 1fr); gap: var(--space-4); align-items: start; }
      .sheet { display: flex; flex-direction: column; align-items: center; gap: var(--space-3); padding: var(--space-4); margin: 2px; background: var(--bg-surface); }
      .avatars { display: flex; align-items: flex-end; gap: var(--space-3); }
      .name { margin: 0; font-size: var(--text-lg); font-weight: 600; color: var(--text-primary); text-align: center; }
      .title { margin: 0; font-size: var(--text-sm); color: var(--accent-text); }
      .facts { width: 100%; margin: 0; }
      .facts div { display: flex; justify-content: space-between; align-items: center; min-height: 36px; border-top: 1px solid var(--border-subtle); font-size: var(--text-sm); }
      .facts dt { color: var(--text-secondary); }
      .facts dd { margin: 0; display: inline-flex; align-items: center; gap: var(--space-1); color: var(--text-primary); }
      .facts dd.coin { color: var(--coin); }
      .shop-link { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); width: 100%; min-height: 44px; margin: 2px; background: var(--bg-elevated); color: var(--text-primary); font-size: var(--text-sm); text-decoration: none; transition: background-color var(--dur-fast) var(--ease); }
      .shop-link:hover { background: var(--bg-hover); }
      .shop-link:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
      .content { display: flex; flex-direction: column; gap: var(--space-4); min-width: 0; }
      .block { padding: var(--space-4); margin: 2px; background: var(--bg-surface); }
      .h2 { margin: 0 0 var(--space-3); font-size: var(--text-md); font-weight: 600; color: var(--text-primary); }
      .masteries { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--space-4); }
      .mastery { display: flex; flex-direction: column; gap: var(--space-1); }
      .mastery-head { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-3); flex-wrap: wrap; }
      .mastery-name { font-size: var(--text-sm); color: var(--text-primary); }
      .mastery-num { font-size: var(--text-xs); color: var(--text-secondary); }
      .mastery-next { font-size: var(--text-2xs); color: var(--text-tertiary); }
      .bar { height: 8px; border-radius: 999px; background: var(--bg-active); overflow: hidden; }
      .fill { height: 100%; width: 100%; background: var(--level); transform-origin: left center; transition: transform var(--dur-base) var(--ease); }
      .table-wrap { overflow-x: auto; }
      .table { width: 100%; border-collapse: collapse; font-size: var(--text-xs); }
      .table th { text-align: left; font-weight: 500; color: var(--text-secondary); padding: var(--space-2); border-bottom: 1px solid var(--border-default); white-space: nowrap; }
      .table td { padding: var(--space-2); border-bottom: 1px solid var(--border-subtle); color: var(--text-primary); min-height: 44px; white-space: nowrap; }
      .table td.wrap { white-space: normal; min-width: 180px; }
      .table .muted { color: var(--text-secondary); }
      .table .right { text-align: right; }
      .table .in { color: var(--success); }
      .table .out { color: var(--danger); }
      .foot { margin: var(--space-3) 0 0; font-size: var(--text-xs); color: var(--text-secondary); }
      .note { margin: 0; font-size: var(--text-sm); color: var(--text-secondary); }
      .retry { margin-top: var(--space-2); min-height: 44px; padding: 0 var(--space-3); border: 1px solid var(--border-default); border-radius: var(--radius-md); background: var(--bg-surface); color: var(--text-primary); font: inherit; cursor: pointer; }
      /* En móvil el tipo (Ingreso/Gasto) se deduce del signo del monto: se oculta para que monto y saldo queden a la vista. */
      @media (max-width: 640px) { .table th:nth-child(3), .table td:nth-child(3), .table .time { display: none; } .table th, .table td { padding: var(--space-2) var(--space-1); } .table td.wrap { min-width: 0; } }
      @media (max-width: 900px) { .grid { grid-template-columns: minmax(0, 1fr); } .body { padding: var(--space-3); } }
    `,
  ],
})
export class ProfilePageComponent implements OnInit {
  private readonly store = inject(Store);

  protected readonly signed = signedAmount;
  protected readonly user = toSignal(this.store.select(selectUser), { initialValue: null });
  protected readonly xp = toSignal(this.store.select(selectXpView), { initialValue: null });
  protected readonly coins = toSignal(this.store.select(selectCoinBalance), { initialValue: 0 });
  protected readonly title = toSignal(this.store.select(selectEquippedTitle), { initialValue: null });
  protected readonly avatar = toSignal(this.store.select(selectCurrentAvatarLoadout), { initialValue: null });
  protected readonly mood = toSignal(this.store.select(selectCompanionMood), { initialValue: 'CALM' as const });
  protected readonly masteries = toSignal(this.store.select(selectMasteries), { initialValue: [] });
  protected readonly ledger = toSignal(this.store.select(selectWalletLedger), { initialValue: [] });
  protected readonly loaded = toSignal(this.store.select(selectProfileLoaded), { initialValue: false });
  protected readonly loading = toSignal(this.store.select(selectProfileLoading), { initialValue: false });
  protected readonly error = toSignal(this.store.select(selectProfileError), { initialValue: null });

  ngOnInit(): void {
    this.enter();
  }

  enter(): void {
    this.store.dispatch(ProfilePageActions.enter());
  }
}
