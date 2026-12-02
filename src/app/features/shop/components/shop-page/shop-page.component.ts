import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import { ShopCategory } from '../../../../core/models/shop.model';
import { IconComponent } from '../../../../shared/components/atoms/icon/icon.component';
import { AlertComponent } from '../../../../shared/components/molecules/alert/alert.component';
import { PageHeaderComponent } from '../../../../shared/components/molecules/page-header/page-header.component';
import { selectCoinBalance } from '../../../economy/state/economy.feature';
import { CATEGORY_LABELS, STATUS_LABELS } from '../../shop.utils';
import { ShopPageActions } from '../../state/shop.actions';
import {
  selectBusyId,
  selectConfirmingDeleteId,
  selectConfirmingId,
  selectCreateFormOpen,
  selectNotice,
  selectShopCategory,
  selectShopError,
  selectShopLoaded,
  selectShopLoading,
  selectShopRows,
  selectSelectedRow,
} from '../../state/shop.feature';
import { CustomRewardFormComponent } from '../custom-reward-form/custom-reward-form.component';
import { ShopDetailComponent } from '../shop-detail/shop-detail.component';

@Component({
  selector: 'app-shop-page',
  standalone: true,
  imports: [PageHeaderComponent, AlertComponent, IconComponent, ShopDetailComponent, CustomRewardFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="shop">
      <app-page-header title="Tienda">
        <div actions class="balance num" title="Tu saldo">
          <app-icon name="coins" [size]="14" />
          <span class="balance-amount" data-testid="shop-balance">{{ coinBalance() }}</span>
          <span class="balance-label">monedas</span>
        </div>
      </app-page-header>

      <main class="body">
        @if (error()) {
          <app-alert variant="error" [dismissible]="true" (dismiss)="dismissError()">{{ error() }}</app-alert>
        }

        @if (notice()) {
          <app-alert variant="success" [dismissible]="true" (dismiss)="dismissNotice()" data-testid="shop-notice">{{ notice() }}</app-alert>
        }

        <div class="tabs" role="tablist" aria-label="Categorías de la tienda">
          @for (c of categories; track c) {
            <button type="button" role="tab" class="tab" [class.active]="category() === c"
                    [attr.aria-selected]="category() === c" [attr.data-testid]="'shop-tab-' + c" (click)="selectCategory(c)">
              {{ labels[c] }}
            </button>
          }
        </div>

        @if (category() === 'CUSTOM') {
          <div class="custom-bar">
            <button type="button" class="new-btn" data-testid="custom-new" [attr.aria-expanded]="createFormOpen()" (click)="toggleCreateForm()">
              <app-icon name="gift" [size]="14" />
              <span>{{ createFormOpen() ? 'Cerrar formulario' : 'Nueva recompensa' }}</span>
            </button>
          </div>
          @if (createFormOpen()) {
            <app-custom-reward-form [busy]="busyId() === 'new'" (create)="createCustom($event)" (cancel)="toggleCreateForm()" />
          }
        }

        @if (loading()) {
          <p class="note" role="status">Cargando la tienda…</p>
        } @else if (loaded() && rows().length === 0 && category() === 'CUSTOM') {
          <p class="note" data-testid="custom-empty">Aún no tienes recompensas propias. Crea una: una tarde libre, un helado, una salida. Tú pones el precio y tú la cumples.</p>
        } @else if (loaded() && rows().length === 0) {
          <p class="note">No hay artículos en esta categoría todavía.</p>
        } @else if (!loaded()) {
          <div class="note">
            <p>No se pudo mostrar la tienda.</p>
            <button type="button" class="retry" (click)="enter()">Reintentar</button>
          </div>
        } @else {
          <div class="layout">
            <ul class="list" role="list" data-testid="shop-list">
              @for (row of rows(); track row.item.id) {
                <li>
                  <button type="button" class="row" [class.selected]="selected()?.item?.id === row.item.id"
                          [attr.data-testid]="'shop-row-' + row.item.code" (click)="selectItem(row.item.id)">
                    <span class="row-main">
                      <span class="row-name">{{ row.item.name }}</span>
                      <span class="row-status" [class]="'status-' + row.status">{{ statusLabels[row.status] }}</span>
                    </span>
                    <span class="row-price num"><app-icon name="coins" [size]="13" />{{ row.item.price }}</span>
                  </button>
                </li>
              }
            </ul>

            <app-shop-detail
              [item]="selected()?.item ?? null"
              [status]="selected()?.status ?? 'AVAILABLE'"
              [quantity]="selected()?.quantity ?? 0"
              [coinBalance]="coinBalance()"
              [confirming]="!!selected() && confirmingId() === selected()!.item.id"
              [busy]="!!selected() && busyId() === selected()!.item.id"
              [confirmingDelete]="!!selected() && confirmingDeleteId() === selected()!.item.id"
              (ask)="askPurchase()"
              (confirm)="confirmPurchase()"
              (cancel)="cancelPurchase()"
              (equip)="toggleEquip($event)"
              (askDelete)="askDelete()"
              (confirmDelete)="confirmDelete()"
              (cancelDelete)="cancelDelete()"
            />
          </div>
        }
      </main>
    </div>
  `,
  styles: [
    `
      .shop { display: flex; flex-direction: column; min-height: 100%; }
      .balance { display: inline-flex; align-items: center; gap: var(--space-1); color: var(--coin); font-size: var(--text-sm); }
      .balance-amount { font-weight: 600; }
      .balance-label { color: var(--text-secondary); }
      .body { display: flex; flex-direction: column; gap: var(--space-4); padding: var(--space-4) var(--space-5); max-width: var(--content-max-width); width: 100%; }
      .tabs { display: flex; gap: var(--space-1); border: 1px solid var(--border-default); border-radius: var(--radius-md); padding: 2px; align-self: flex-start; max-width: 100%; overflow-x: auto; }
      .tab { min-height: 36px; padding: 0 var(--space-3); border: 0; border-radius: var(--radius-sm); background: transparent; color: var(--text-secondary); font: inherit; font-size: var(--text-sm); cursor: pointer; white-space: nowrap; }
      .tab:hover { background: var(--bg-hover); color: var(--text-primary); }
      .tab.active { background: var(--bg-active); color: var(--text-primary); }
      .custom-bar { display: flex; }
      .new-btn { display: inline-flex; align-items: center; gap: var(--space-2); min-height: 40px; padding: 0 var(--space-3); border: 1px solid var(--border-default); border-radius: var(--radius-md); background: var(--bg-surface); color: var(--text-primary); font: inherit; font-size: var(--text-sm); cursor: pointer; }
      .new-btn:hover { background: var(--bg-hover); }
      .layout { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: var(--space-4); align-items: start; }
      .list { list-style: none; margin: 0; padding: 0; border: 1px solid var(--border-default); border-radius: var(--radius-lg); background: var(--bg-surface); overflow: hidden; }
      .list li + li { border-top: 1px solid var(--border-subtle); }
      .row { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); width: 100%; min-height: 48px; padding: var(--space-2) var(--space-4); border: 0; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; transition: background-color var(--dur-fast) var(--ease); }
      .row:hover { background: var(--bg-hover); }
      .row.selected { background: var(--bg-active); box-shadow: inset 2px 0 0 var(--accent); }
      .row-main { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
      .row-name { font-size: var(--text-sm); color: var(--text-primary); }
      .row-status { font-size: var(--text-xs); color: var(--text-secondary); }
      .status-EQUIPPED { color: var(--success); }
      .status-AVAILABLE { color: var(--accent-text); }
      .row-price { display: inline-flex; align-items: center; gap: var(--space-1); color: var(--coin); font-size: var(--text-sm); }
      .note { margin: 0; font-size: var(--text-sm); color: var(--text-secondary); }
      .retry { margin-top: var(--space-2); min-height: 36px; padding: 0 var(--space-3); border: 1px solid var(--border-default); border-radius: var(--radius-md); background: var(--bg-surface); color: var(--text-primary); font: inherit; cursor: pointer; }
      @media (max-width: 900px) { .layout { grid-template-columns: minmax(0, 1fr); } .body { padding: var(--space-3); } .row { min-height: 52px; } }
    `,
  ],
})
export class ShopPageComponent implements OnInit {
  private readonly store = inject(Store);

  protected readonly categories: ShopCategory[] = ['CONSUMABLE', 'PALETTE', 'TITLE', 'CUSTOM'];
  protected readonly labels = CATEGORY_LABELS;
  protected readonly statusLabels = STATUS_LABELS;

  protected readonly rows = toSignal(this.store.select(selectShopRows), { initialValue: [] });
  protected readonly selected = toSignal(this.store.select(selectSelectedRow), { initialValue: null });
  protected readonly category = toSignal(this.store.select(selectShopCategory), { initialValue: 'CONSUMABLE' as ShopCategory });
  protected readonly coinBalance = toSignal(this.store.select(selectCoinBalance), { initialValue: 0 });
  protected readonly loading = toSignal(this.store.select(selectShopLoading), { initialValue: false });
  protected readonly loaded = toSignal(this.store.select(selectShopLoaded), { initialValue: false });
  protected readonly error = toSignal(this.store.select(selectShopError), { initialValue: null });
  protected readonly confirmingId = toSignal(this.store.select(selectConfirmingId), { initialValue: null });
  protected readonly busyId = toSignal(this.store.select(selectBusyId), { initialValue: null });
  protected readonly confirmingDeleteId = toSignal(this.store.select(selectConfirmingDeleteId), { initialValue: null });
  protected readonly createFormOpen = toSignal(this.store.select(selectCreateFormOpen), { initialValue: false });
  protected readonly notice = toSignal(this.store.select(selectNotice), { initialValue: null });
  private readonly selectedId = computed(() => this.selected()?.item.id ?? null);

  ngOnInit(): void {
    this.enter();
  }

  enter(): void {
    this.store.dispatch(ShopPageActions.enter());
  }
  selectCategory(category: ShopCategory): void {
    this.store.dispatch(ShopPageActions.selectCategory({ category }));
  }
  selectItem(itemId: string): void {
    this.store.dispatch(ShopPageActions.selectItem({ itemId }));
  }
  askPurchase(): void {
    const id = this.selectedId();
    if (id) this.store.dispatch(ShopPageActions.askPurchase({ itemId: id }));
  }
  cancelPurchase(): void {
    this.store.dispatch(ShopPageActions.cancelPurchase());
  }
  confirmPurchase(): void {
    const id = this.selectedId();
    if (id) this.store.dispatch(ShopPageActions.confirmPurchase({ itemId: id }));
  }
  toggleEquip(equipped: boolean): void {
    const id = this.selectedId();
    if (id) this.store.dispatch(ShopPageActions.toggleEquip({ itemId: id, equipped }));
  }
  toggleCreateForm(): void {
    this.store.dispatch(ShopPageActions.toggleCreateForm());
  }
  createCustom(draft: { title: string; price: number }): void {
    this.store.dispatch(ShopPageActions.createCustomReward(draft));
  }
  askDelete(): void {
    const id = this.selectedId();
    if (id) this.store.dispatch(ShopPageActions.askDelete({ itemId: id }));
  }
  cancelDelete(): void {
    this.store.dispatch(ShopPageActions.cancelDelete());
  }
  confirmDelete(): void {
    const id = this.selectedId();
    if (id) this.store.dispatch(ShopPageActions.confirmDelete({ itemId: id }));
  }
  dismissNotice(): void {
    this.store.dispatch(ShopPageActions.dismissNotice());
  }
  dismissError(): void {
    this.store.dispatch(ShopPageActions.dismissError());
  }
}
