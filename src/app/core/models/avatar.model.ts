export const SKIN_TONES = ['s1', 's2', 's3', 's4'] as const;
export const HAIR_STYLES = ['h0', 'h1', 'h2', 'h3'] as const;
export const HAIR_COLORS = ['c1', 'c2', 'c3', 'c4'] as const;
export const ACCENT_KEYS = ['crimson', 'arcane', 'cyber', 'success', 'gold'] as const;

export interface AvatarConfig {
  skinTone: (typeof SKIN_TONES)[number];
  hairStyle: (typeof HAIR_STYLES)[number];
  hairColor: (typeof HAIR_COLORS)[number];
  accentKey: (typeof ACCENT_KEYS)[number];
}

/** Lo que se dibuja: la configuración base más los accesorios equipados (clave de efecto o null). */
export interface AvatarLoadout extends AvatarConfig {
  headgear: string | null;
  eyewear: string | null;
  frame: string | null;
}

export const DEFAULT_AVATAR_CONFIG: AvatarConfig = { skinTone: 's2', hairStyle: 'h1', hairColor: 'c1', accentKey: 'crimson' };

export interface AvatarView {
  avatarConfig: AvatarConfig;
  avatarLoadout: AvatarLoadout;
}
