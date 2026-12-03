import { createFeature, createReducer, on } from '@ngrx/store';
import { AvatarConfig, DEFAULT_AVATAR_CONFIG } from '../../../core/models/avatar.model';
import { AuthActions } from '../../auth/state/auth.actions';
import { AvatarApiActions, AvatarPageActions } from './avatar.actions';

export interface AvatarState {
  config: AvatarConfig;
  loaded: boolean;
  error: string | null;
}

export const initialAvatarState: AvatarState = { config: DEFAULT_AVATAR_CONFIG, loaded: false, error: null };

export const avatarFeature = createFeature({
  name: 'avatar',
  reducer: createReducer(
    initialAvatarState,
    // Cambio optimista: el dibujo se actualiza al instante; si el servidor lo rechaza, se vuelve a cargar lo guardado.
    on(AvatarPageActions.update, (state, { patch }) => ({ ...state, config: { ...state.config, ...patch }, error: null })),
    on(AvatarApiActions.loadSuccess, AvatarApiActions.updateSuccess, (state, { config }) => ({ ...state, config, loaded: true, error: null })),
    on(AvatarApiActions.failure, (state, { error }) => ({ ...state, error })),
    on(AuthActions.logout, () => initialAvatarState)
  ),
});

export const { selectConfig: selectAvatarConfig, selectError: selectAvatarError } = avatarFeature;
