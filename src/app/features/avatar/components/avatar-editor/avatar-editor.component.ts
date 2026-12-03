import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import {
  ACCENT_KEYS,
  AvatarConfig,
  AvatarLoadout,
  HAIR_COLORS,
  HAIR_STYLES,
  SKIN_TONES,
} from '../../../../core/models/avatar.model';
import { HeroAvatarComponent } from '../../../../shared/components/atoms/hero-avatar/hero-avatar.component';
import { ACCENT_COLORS, HAIR_COLOR_VALUES, SKIN_COLORS } from '../../../../shared/components/atoms/hero-avatar/hero.utils';

const HAIR_STYLE_LABELS: Readonly<Record<string, string>> = { h0: 'Sin cabello', h1: 'Corto', h2: 'Largo', h3: 'Puntas' };
const HAIR_COLOR_LABELS: Readonly<Record<string, string>> = { c1: 'Negro', c2: 'Castaño', c3: 'Rubio', c4: 'Plata' };
const ACCENT_LABELS: Readonly<Record<string, string>> = { crimson: 'Carmesí', arcane: 'Arcano', cyber: 'Cian', success: 'Esmeralda', gold: 'Ámbar' };

/** Editor del avatar base: cuatro opciones de listas cerradas con vista previa al instante. Presentacional puro. */
@Component({
  selector: 'app-avatar-editor',
  standalone: true,
  imports: [HeroAvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="editor pixel-frame" aria-label="Tu avatar" data-testid="avatar-editor">
      <div class="preview">
        <app-hero-avatar [loadout]="loadout" [size]="120" />
        @if (previewNote) { <p class="note" data-testid="avatar-preview-note">{{ previewNote }}</p> }
      </div>

      <div class="options">
        <fieldset class="group">
          <legend>Piel</legend>
          <div class="row">
            @for (key of skinTones; track key) {
              <button type="button" class="swatch" [style.background]="skinColors[key]" [attr.aria-pressed]="config.skinTone === key"
                      [attr.aria-label]="'Piel ' + $index" [attr.data-testid]="'skin-' + key" (click)="change.emit({ skinTone: key })"></button>
            }
          </div>
        </fieldset>
        <fieldset class="group">
          <legend>Cabello</legend>
          <div class="row">
            @for (key of hairStyles; track key) {
              <button type="button" class="chip" [attr.aria-pressed]="config.hairStyle === key" [attr.data-testid]="'hair-style-' + key"
                      (click)="change.emit({ hairStyle: key })">{{ hairStyleLabels[key] }}</button>
            }
          </div>
        </fieldset>
        <fieldset class="group">
          <legend>Color del cabello</legend>
          <div class="row">
            @for (key of hairColors; track key) {
              <button type="button" class="swatch" [style.background]="hairColorValues[key]" [attr.aria-pressed]="config.hairColor === key"
                      [attr.aria-label]="hairColorLabels[key]" [attr.data-testid]="'hair-color-' + key" (click)="change.emit({ hairColor: key })"></button>
            }
          </div>
        </fieldset>
        <fieldset class="group">
          <legend>Ropa (acento)</legend>
          <div class="row">
            @for (key of accentKeys; track key) {
              <button type="button" class="swatch" [style.background]="accentColors[key]" [attr.aria-pressed]="config.accentKey === key"
                      [attr.aria-label]="accentLabels[key]" [attr.data-testid]="'accent-' + key" (click)="change.emit({ accentKey: key })"></button>
            }
          </div>
        </fieldset>
      </div>
    </section>
  `,
  styles: [
    `
      .editor { display: flex; gap: var(--space-4); margin: 2px; padding: var(--space-4); background: var(--bg-surface); align-items: flex-start; flex-wrap: wrap; }
      .preview { display: flex; flex-direction: column; align-items: center; gap: var(--space-2); }
      .note { margin: 0; max-width: 120px; text-align: center; font-size: var(--text-2xs); color: var(--text-secondary); }
      .options { display: flex; flex-direction: column; gap: var(--space-3); flex: 1; min-width: 200px; }
      .group { margin: 0; padding: 0; border: 0; }
      .group legend { padding: 0; margin-bottom: var(--space-1); font-size: var(--text-xs); color: var(--text-secondary); }
      .row { display: flex; gap: var(--space-2); flex-wrap: wrap; }
      .swatch { width: 40px; height: 40px; border: 2px solid var(--border-pixel); border-radius: 0; cursor: pointer; transition: transform var(--dur-fast) var(--ease); }
      .swatch[aria-pressed='true'] { outline: 2px solid var(--border-dialog); outline-offset: 2px; }
      .swatch:active { transform: translateY(2px); }
      .chip { min-height: 40px; padding: 0 var(--space-3); border: 2px solid var(--border-pixel); border-radius: 0; background: var(--bg-elevated); color: var(--text-primary); font: inherit; font-size: var(--text-xs); cursor: pointer; }
      .chip[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--text-on-accent); font-weight: 600; }
      .swatch:focus-visible, .chip:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    `,
  ],
})
export class AvatarEditorComponent {
  @Input({ required: true }) config!: AvatarConfig;
  @Input({ required: true }) loadout!: AvatarLoadout;
  @Input() previewNote = '';
  @Output() change = new EventEmitter<Partial<AvatarConfig>>();

  protected readonly skinTones = SKIN_TONES;
  protected readonly hairStyles = HAIR_STYLES;
  protected readonly hairColors = HAIR_COLORS;
  protected readonly accentKeys = ACCENT_KEYS;
  protected readonly skinColors = SKIN_COLORS;
  protected readonly hairColorValues = HAIR_COLOR_VALUES;
  protected readonly accentColors = ACCENT_COLORS;
  protected readonly hairStyleLabels = HAIR_STYLE_LABELS;
  protected readonly hairColorLabels = HAIR_COLOR_LABELS;
  protected readonly accentLabels = ACCENT_LABELS;
}
