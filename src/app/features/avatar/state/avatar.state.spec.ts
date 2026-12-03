import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { Observable, of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { AvatarConfig, DEFAULT_AVATAR_CONFIG } from '../../../core/models/avatar.model';
import { ShopItem } from '../../../core/models/shop.model';
import { AvatarService } from '../../../core/services/avatar.service';
import { AuthActions, AuthApiActions } from '../../auth/state/auth.actions';
import { initialShopState } from '../../shop/state/shop.feature';
import { AvatarApiActions, AvatarPageActions } from './avatar.actions';
import { AvatarEffects } from './avatar.effects';
import { avatarFeature, initialAvatarState } from './avatar.feature';
import { selectCurrentAvatarLoadout, selectPreviewAvatarLoadout } from './avatar.selectors';

const cfg = (over: Partial<AvatarConfig> = {}): AvatarConfig => ({ ...DEFAULT_AVATAR_CONFIG, ...over });

describe('avatarFeature', () => {
  const reduce = avatarFeature.reducer;
  it('arranca con la configuración por defecto', () => {
    expect(reduce(undefined, { type: '@@init' })).toEqual(initialAvatarState);
  });
  it('cambiar una opción se ve al instante (optimista) y no toca las demás', () => {
    const s = reduce(initialAvatarState, AvatarPageActions.update({ patch: { hairColor: 'c3' } }));
    expect(s.config).toEqual(cfg({ hairColor: 'c3' }));
  });
  it('lo que confirma el servidor reemplaza lo local; un fallo guarda el mensaje', () => {
    let s = reduce(initialAvatarState, AvatarPageActions.update({ patch: { hairStyle: 'h2' } }));
    s = reduce(s, AvatarApiActions.updateSuccess({ config: cfg({ hairStyle: 'h2' }) }));
    expect(s).toMatchObject({ loaded: true, config: { hairStyle: 'h2' }, error: null });
    s = reduce(s, AvatarApiActions.failure({ error: 'No se pudo guardar tu avatar.' }));
    expect(s.error).toBe('No se pudo guardar tu avatar.');
  });
  it('cerrar sesión restablece', () => {
    expect(reduce(reduce(initialAvatarState, AvatarApiActions.loadSuccess({ config: cfg({ skinTone: 's4' }) })), AuthActions.logout())).toEqual(initialAvatarState);
  });
});

describe('selectores del avatar', () => {
  const item = (id: string, category: ShopItem['category'], effectKey: string): ShopItem => ({
    id, code: id, name: `Nombre ${id}`, description: '', category, price: 100, minLevel: 1, maxStock: 1, effectKey, scope: 'SYSTEM',
  });
  const items = [item('h', 'HEADGEAR', 'wizard'), item('c', 'HEADGEAR', 'crown'), item('f', 'FRAME', 'gold'), item('p', 'PALETTE', 'arcane')];
  const state = (inventory: { itemId: string; quantity: number; isEquipped: boolean }[], selectedId: string | null = null, category: 'AVATAR' | 'PALETTE' = 'AVATAR') => ({
    avatar: { ...initialAvatarState, config: cfg({ accentKey: 'arcane' }) },
    shop: { ...initialShopState, items, inventory, selectedId, category },
    economy: { coinBalance: 0 },
    gamification: { settings: null },
    auth: { user: null, token: null, isAuthenticated: false, isLoading: false, error: null },
  });

  it('el avatar actual combina su configuración con los accesorios equipados', () => {
    const l = selectCurrentAvatarLoadout(state([{ itemId: 'h', quantity: 1, isEquipped: true }, { itemId: 'f', quantity: 1, isEquipped: false }]));
    expect(l).toMatchObject({ accentKey: 'arcane', headgear: 'wizard', frame: null });
  });
  it('un accesorio comprado pero no equipado no se dibuja; una paleta equipada tampoco', () => {
    const l = selectCurrentAvatarLoadout(state([{ itemId: 'c', quantity: 1, isEquipped: false }, { itemId: 'p', quantity: 1, isEquipped: true }]));
    expect(l).toMatchObject({ headgear: null, eyewear: null, frame: null });
  });
  it('el probador pone el accesorio elegido en la tienda sin comprarlo', () => {
    const s = state([{ itemId: 'h', quantity: 1, isEquipped: true }], 'c');
    expect(selectPreviewAvatarLoadout(s).headgear).toBe('crown');
    expect(selectCurrentAvatarLoadout(s).headgear).toBe('wizard');
  });
  it('elegir algo que no es accesorio no cambia la vista previa', () => {
    const s = state([], 'p', 'PALETTE');
    expect(selectPreviewAvatarLoadout(s)).toEqual(selectCurrentAvatarLoadout(s));
  });
});

describe('AvatarEffects', () => {
  function setup(actions: Observable<Action>, service: Partial<Record<keyof AvatarService, unknown>>) {
    TestBed.configureTestingModule({ providers: [AvatarEffects, provideMockActions(() => actions), { provide: AvatarService, useValue: service }] });
    return TestBed.inject(AvatarEffects);
  }
  const collect = (s: Observable<Action>): Action[] => { const out: Action[] = []; s.subscribe((a) => out.push(a)); return out; };
  const view = (config: AvatarConfig) => ({ avatarConfig: config, avatarLoadout: { ...config, headgear: null, eyewear: null, frame: null } });

  it('carga la configuración al iniciar sesión y la recarga si algo falló', () => {
    const effects = setup(of(AuthApiActions.sessionRestored({ response: {} as never })), { get: vi.fn(() => of(view(cfg({ skinTone: 's3' })))) });
    expect(collect(effects.load$)).toEqual([AvatarApiActions.loadSuccess({ config: cfg({ skinTone: 's3' }) })]);
    TestBed.resetTestingModule();
    const retry = setup(of(AvatarApiActions.failure({ error: 'x' })), { get: vi.fn(() => of(view(cfg()))) });
    expect(collect(retry.load$)).toEqual([AvatarApiActions.loadSuccess({ config: cfg() })]);
  });
  it('guardar un cambio llama al servicio con solo ese cambio', () => {
    const update = vi.fn(() => of(view(cfg({ hairColor: 'c2' }))));
    const effects = setup(of(AvatarPageActions.update({ patch: { hairColor: 'c2' } })), { update });
    expect(collect(effects.update$)).toEqual([AvatarApiActions.updateSuccess({ config: cfg({ hairColor: 'c2' }) })]);
    expect(update).toHaveBeenCalledWith({ hairColor: 'c2' });
  });
  it('un 400 del servidor emite el fallo con mensaje (y el efecto de carga restaura lo guardado)', () => {
    const error = { error: { message: 'hairColor must be one of the following values' }, status: 400 };
    const effects = setup(of(AvatarPageActions.update({ patch: { hairColor: 'c2' } })), { update: () => throwError(() => error) });
    expect(collect(effects.update$)[0].type).toBe(AvatarApiActions.failure.type);
  });
});
