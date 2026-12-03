import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import { ShopTab } from '../../../../core/models/shop.model';
import { IconComponent } from '../../../../shared/components/atoms/icon/icon.component';
import { AlertComponent } from '../../../../shared/components/molecules/alert/alert.component';
import { PageHeaderComponent } from '../../../../shared/components/molecules/page-header/page-header.component';
import { selectCoinBalance } from '../../../economy/state/economy.feature';
import { TAB_LABELS } from '../../shop.utils';
import { ShopPageActions } from '../../state/shop.actions';
import {
  selectBackpack,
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
import { AvatarEditorComponent } from '../../../avatar/components/avatar-editor/avatar-editor.component';
import { AvatarPageActions } from '../../../avatar/state/avatar.actions';
import { selectAvatarConfig } from '../../../avatar/state/avatar.feature';
import { selectPreviewAvatarLoadout } from '../../../avatar/state/avatar.selectors';
import { AvatarConfig } from '../../../../core/models/avatar.model';
import { isAvatarCategory } from '../../shop.utils';
import { CustomRewardFormComponent } from '../custom-reward-form/custom-reward-form.component';
import { ShopBackpackComponent } from '../shop-backpack/shop-backpack.component';
import { ShopItemCardComponent } from '../shop-item-card/shop-item-card.component';
import { ShopDetailComponent } from '../shop-detail/shop-detail.component';

@Component({
  selector: 'app-shop-page',
  standalone: true,
  imports: [AvatarEditorComponent, PageHeaderComponent, AlertComponent, IconComponent, ShopDetailComponent, CustomRewardFormComponent, ShopItemCardComponent, ShopBackpackComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="shop">
      <app-page-header title="Tienda">
        <div actions class="balance num pixel-frame" title="Tu saldo">
          <span class="balance-label">Disponible</span>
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
            <button type="button" role="tab" class="tab pixel-frame" [class.active]="category() === c"
                    [attr.aria-selected]="category() === c" [attr.data-testid]="'shop-tab-' + c" (click)="selectCategory(c)">
              {{ labels[c] }}
            </button>
          }
        </div>

        @if (loading()) {
          <p class="note" role="status">Cargando la tienda…</p>
        } @else if (!loaded()) {
          <div class="note">
            <p>No se pudo mostrar la tienda.</p>
            <button type="button" class="retry" (click)="enter()">Reintentar</button>
          </div>
        } @else {
          <div class="layout">
            <section class="main" [attr.aria-label]="labels[category()]">
              @if (category() === 'CUSTOM') {
                <div class="custom-bar">
                  <p class="custom-intro">Recompensas reales que te das tú: tú pones el precio y tú las cumples.</p>
                  <button type="button" class="new-btn pixel-frame" data-testid="custom-new" [attr.aria-expanded]="createFormOpen()" (click)="toggleCreateForm()">
                    <app-icon name="gift" [size]="14" />
                    <span>{{ createFormOpen() ? 'Cerrar formulario' : 'Nueva recompensa' }}</span>
                  </button>
                </div>
                @if (createFormOpen()) {
                  <app-custom-reward-form [busy]="busyId() === 'new'" (create)="createCustom($event)" (cancel)="toggleCreateForm()" />
                }
              }

              @if (rows().length === 0) {
                @if (category() === 'CUSTOM') {
                  <p class="note" data-testid="custom-empty">Aún no tienes recompensas propias. Crea una: una tarde libre, un helado, una salida. Tú pones el precio y tú la cumples.</p>
                } @else {
                  <p class="note">No hay artículos en esta categoría todavía.</p>
                }
              } @else {
                <div class="cards" data-testid="shop-list">
                  @for (row of rows(); track row.item.id) {
                    <app-shop-item-card
                      [item]="row.item"
                      [status]="row.status"
                      [coinBalance]="coinBalance()"
                      [selected]="selected()?.item?.id === row.item.id"
                      [confirming]="confirmingId() === row.item.id"
                      [busy]="busyId() === row.item.id"
                      (choose)="selectItem(row.item.id)"
                      (ask)="askPurchase(row.item.id)"
                      (confirm)="confirmPurchase(row.item.id)"
                      (cancel)="cancelPurchase()"
                      (equip)="toggleEquip(row.item.id, $event)"
                    />
                  }
                </div>
              }
            </section>

            <aside class="side">
              @if (category() === 'AVATAR') {
                <app-avatar-editor
                  [config]="avatarConfig()"
                  [loadout]="previewLoadout()"
                  [previewNote]="previewNote()"
                  (change)="updateAvatar($event)"
                />
              }
              <app-shop-detail
                [item]="selected()?.item ?? null"
                [quantity]="selected()?.quantity ?? 0"
                [busy]="!!selected() && busyId() === selected()!.item.id"
                [confirmingDelete]="!!selected() && confirmingDeleteId() === selected()!.item.id"
                (askDelete)="askDelete()"
                (confirmDelete)="confirmDelete()"
                (cancelDelete)="cancelDelete()"
              />
              <app-shop-backpack [entries]="backpack()" />
              <p class="trust pixel-dialog" data-testid="shop-trust">Aquí no se compra XP ni tareas hechas. Todo lo que gastas, lo ganaste.</p>
            </aside>
          </div>
        }
      </main>
    </div>
  `,
  styles: [
    `
      .shop { display: flex; flex-direction: column; min-height: 100%; }
      .balance { display: inline-flex; align-items: center; gap: var(--space-2); padding: 4px var(--space-3); --frame: var(--coin); margin: 2px; color: var(--coin); font-size: var(--text-sm); }
      .balance-amount { font-weight: 600; }
      .balance-label { color: var(--text-secondary); }
      .body { display: flex; flex-direction: column; gap: var(--space-4); padding: var(--space-4) var(--space-5); max-width: var(--content-max-width); width: 100%; }
      .tabs { display: flex; gap: var(--space-2); flex-wrap: wrap; }
      .tab { min-height: 40px; padding: 0 var(--space-3); margin: 2px; background: var(--bg-surface); color: var(--text-secondary); font: inherit; font-size: var(--text-sm); cursor: pointer; white-space: nowrap; transition: background-color var(--dur-fast) var(--ease); }
      .tab:hover { background: var(--bg-hover); color: var(--text-primary); }
      .tab:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
      .tab.active { background: var(--accent); --frame: var(--accent); color: var(--text-on-accent); font-weight: 600; }
      .layout { display: grid; grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr); gap: var(--space-4); align-items: start; }
      .main { display: flex; flex-direction: column; gap: var(--space-3); min-width: 0; }
      .cards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); }
      .side { display: flex; flex-direction: column; gap: var(--space-3); min-width: 0; }
      .custom-bar { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); flex-wrap: wrap; }
      .custom-intro { margin: 0; font-size: var(--text-sm); color: var(--text-secondary); }
      .new-btn { display: inline-flex; align-items: center; gap: var(--space-2); min-height: 40px; padding: 0 var(--space-3); margin: 2px; background: var(--bg-surface); color: var(--text-primary); font: inherit; font-size: var(--text-sm); cursor: pointer; }
      .new-btn:hover { background: var(--bg-hover); }
      .note { margin: 0; font-size: var(--text-sm); color: var(--text-secondary); }
      .trust { margin: 0; padding: var(--space-3) var(--space-4); margin: 2px; font-size: var(--text-xs); line-height: 1.5; color: var(--text-primary); }
      .retry { margin-top: var(--space-2); min-height: 36px; padding: 0 var(--space-3); border: 1px solid var(--border-default); border-radius: var(--radius-md); background: var(--bg-surface); color: var(--text-primary); font: inherit; cursor: pointer; }
      @media (max-width: 1000px) { .layout { grid-template-columns: minmax(0, 1fr); } }
      @media (max-width: 640px) { .cards { grid-template-columns: minmax(0, 1fr); } .body { padding: var(--space-3); } }
    `,
  ],
})
export class ShopPageComponent implements OnInit {
  private readonly store = inject(Store);

  protected readonly categories: ShopTab[] = ['CONSUMABLE', 'PALETTE', 'AVATAR', 'TITLE', 'CUSTOM'];
  protected readonly labels = TAB_LABELS;

  protected readonly rows = toSignal(this.store.select(selectShopRows), { initialValue: [] });
  protected readonly selected = toSignal(this.store.select(selectSelectedRow), { initialValue: null });
  protected readonly category = toSignal(this.store.select(selectShopCategory), { initialValue: 'CONSUMABLE' as ShopTab });
  protected readonly coinBalance = toSignal(this.store.select(selectCoinBalance), { initialValue: 0 });
  protected readonly loading = toSignal(this.store.select(selectShopLoading), { initialValue: false });
  protected readonly loaded = toSignal(this.store.select(selectShopLoaded), { initialValue: false });
  protected readonly error = toSignal(this.store.select(selectShopError), { initialValue: null });
  protected readonly confirmingId = toSignal(this.store.select(selectConfirmingId), { initialValue: null });
  protected readonly busyId = toSignal(this.store.select(selectBusyId), { initialValue: null });
  protected readonly confirmingDeleteId = toSignal(this.store.select(selectConfirmingDeleteId), { initialValue: null });
  protected readonly createFormOpen = toSignal(this.store.select(selectCreateFormOpen), { initialValue: false });
  protected readonly notice = toSignal(this.store.select(selectNotice), { initialValue: null });
  protected readonly avatarConfig = toSignal(this.store.select(selectAvatarConfig), { initialValue: { skinTone: 's2', hairStyle: 'h1', hairColor: 'c1', accentKey: 'crimson' } as AvatarConfig });
  protected readonly previewLoadout = toSignal(this.store.select(selectPreviewAvatarLoadout), {
    initialValue: { skinTone: 's2', hairStyle: 'h1', hairColor: 'c1', accentKey: 'crimson', headgear: null, eyewear: null, frame: null },
  });
  protected readonly previewNote = computed(() => {
    const row = this.selected();
    return row && isAvatarCategory(row.item.category) && row.status !== 'EQUIPPED' ? `Vista previa con «${row.item.name}».` : '';
  });
  protected readonly backpack = toSignal(this.store.select(selectBackpack), { initialValue: [] });
  private readonly selectedId = computed(() => this.selected()?.item.id ?? null);

  ngOnInit(): void {
    this.enter();
  }

  enter(): void {
    this.store.dispatch(ShopPageActions.enter());
  }
  updateAvatar(patch: Partial<AvatarConfig>): void {
    this.store.dispatch(AvatarPageActions.update({ patch }));
  }
  selectCategory(category: ShopTab): void {
    this.store.dispatch(ShopPageActions.selectCategory({ category }));
  }
  selectItem(itemId: string): void {
    this.store.dispatch(ShopPageActions.selectItem({ itemId }));
  }
  askPurchase(itemId: string): void {
    this.store.dispatch(ShopPageActions.askPurchase({ itemId }));
  }
  cancelPurchase(): void {
    this.store.dispatch(ShopPageActions.cancelPurchase());
  }
  confirmPurchase(itemId: string): void {
    this.store.dispatch(ShopPageActions.confirmPurchase({ itemId }));
  }
  toggleEquip(itemId: string, equipped: boolean): void {
    this.store.dispatch(ShopPageActions.toggleEquip({ itemId, equipped }));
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
