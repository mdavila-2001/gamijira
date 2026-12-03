import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { AvatarConfig, AvatarLoadout, DEFAULT_AVATAR_CONFIG } from '../../../../core/models/avatar.model';
import { AvatarEditorComponent } from './avatar-editor.component';

describe('AvatarEditorComponent', () => {
  const loadout: AvatarLoadout = { ...DEFAULT_AVATAR_CONFIG, headgear: null, eyewear: null, frame: null };
  function render(config: AvatarConfig = DEFAULT_AVATAR_CONFIG, previewNote = '') {
    const f = TestBed.configureTestingModule({ imports: [AvatarEditorComponent] }).createComponent(AvatarEditorComponent);
    f.componentRef.setInput('config', config);
    f.componentRef.setInput('loadout', loadout);
    f.componentRef.setInput('previewNote', previewNote);
    f.detectChanges();
    return f;
  }
  const btn = (f: ReturnType<typeof render>, id: string) => (f.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(`[data-testid="${id}"]`);

  it('muestra la vista previa y marca la opción activa de cada grupo', () => {
    const f = render({ skinTone: 's3', hairStyle: 'h2', hairColor: 'c4', accentKey: 'gold' });
    expect((f.nativeElement as HTMLElement).querySelector('app-hero-avatar svg')).not.toBeNull();
    for (const id of ['skin-s3', 'hair-style-h2', 'hair-color-c4', 'accent-gold']) expect(btn(f, id)?.getAttribute('aria-pressed')).toBe('true');
    expect(btn(f, 'skin-s1')?.getAttribute('aria-pressed')).toBe('false');
  });
  it('cada clic emite solo el cambio de esa opción', () => {
    const f = render();
    const out: Partial<AvatarConfig>[] = [];
    f.componentInstance.change.subscribe((p) => out.push(p));
    btn(f, 'skin-s4')?.click();
    btn(f, 'hair-style-h0')?.click();
    btn(f, 'hair-color-c3')?.click();
    btn(f, 'accent-arcane')?.click();
    expect(out).toEqual([{ skinTone: 's4' }, { hairStyle: 'h0' }, { hairColor: 'c3' }, { accentKey: 'arcane' }]);
  });
  it('solo ofrece claves del catálogo: 4 pieles, 4 estilos, 4 colores y 5 acentos', () => {
    const f = render();
    const count = (prefix: string) => (f.nativeElement as HTMLElement).querySelectorAll(`[data-testid^="${prefix}"]`).length;
    expect([count('skin-'), count('hair-style-'), count('hair-color-'), count('accent-')]).toEqual([4, 4, 4, 5]);
  });
  it('los botones de color tienen nombre accesible', () => {
    const f = render();
    expect(btn(f, 'hair-color-c3')?.getAttribute('aria-label')).toBe('Rubio');
    expect(btn(f, 'accent-arcane')?.getAttribute('aria-label')).toBe('Arcano');
  });
  it('sin nada que probar no hay nota', () => {
    expect(btn(render(DEFAULT_AVATAR_CONFIG, ''), 'avatar-preview-note')).toBeNull();
  });
  it('probando un accesorio la nota lo nombra', () => {
    expect((render(DEFAULT_AVATAR_CONFIG, 'Vista previa con «Corona».').nativeElement as HTMLElement).textContent).toContain('Vista previa con «Corona»');
  });
});
