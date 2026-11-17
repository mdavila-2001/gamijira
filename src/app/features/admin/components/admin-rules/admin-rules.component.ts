import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { GamificationSettings } from '../../../../core/models/admin.model';
import { AdminPageActions } from '../../state/admin.actions';
import { selectAdminIsSaving, selectSettings } from '../../state/admin.feature';
import { levelForXp, streakMultiplier, xpForLevel } from '../../utils/rules-preview.util';

@Component({
  selector: 'app-admin-rules',
  standalone: true,
  imports: [ReactiveFormsModule, AsyncPipe],
  template: `
    @if (settings()) {
    <form [formGroup]="form" (ngSubmit)="save()" class="rules" novalidate>
      <div class="field">
        <label for="streakBonusPerDay">Bono de XP por día de racha</label>
        <input
          id="streakBonusPerDay"
          type="number"
          step="0.01"
          min="0"
          max="0.5"
          formControlName="streakBonusPerDay"
        />
        <small>0.05 equivale a +5 % por cada día de racha (máximo 0.5).</small>
      </div>

      <div class="field">
        <label for="maxStreakDays">Días de racha con bono máximo</label>
        <input id="maxStreakDays" type="number" step="1" min="1" max="60" formControlName="maxStreakDays" />
        <small>A partir de estos días el bono ya no sigue creciendo.</small>
      </div>

      <div class="field">
        <label for="levelFactor">Factor de nivel</label>
        <input id="levelFactor" type="number" step="0.01" min="0.01" max="1" formControlName="levelFactor" />
        <small>Nivel = parte entera de (factor × √XP) + 1. Un factor mayor sube de nivel más rápido.</small>
      </div>

      @if (form.invalid) {
        <p class="invalid">Revisa los valores: bono 0–0.5, días 1–60 y factor 0.01–1.</p>
      }

      <button
        type="submit"
        class="btn primary"
        data-testid="rules-save"
        [disabled]="form.invalid || form.pristine || (saving$ | async)"
      >
        Guardar reglas
      </button>
      <p class="note">
        Si cambias el factor de nivel, el nivel de todos los usuarios se recalcula con su XP actual.
      </p>
    </form>

    <aside class="preview" data-testid="rules-preview">
      <h3>Vista previa</h3>
      <ul>
        @for (streak of [1, 5, 10]; track streak) {
          <li>Racha de {{ streak }} {{ streak === 1 ? 'día' : 'días' }}: XP × {{ multiplier(streak) }}</li>
        }
      </ul>
      <ul>
        @for (level of [2, 5, 10]; track level) {
          <li>Nivel {{ level }} desde {{ xpFor(level) }} XP</li>
        }
      </ul>
      <p class="note">100 XP = nivel {{ levelAt(100) }}, 1000 XP = nivel {{ levelAt(1000) }}</p>
    </aside>
    } @else {
      <p class="note" data-testid="rules-loading">Cargando reglas...</p>
    }
  `,
  styles: [
    `
      :host { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: 1.5rem; align-items: start; }
      .rules, .preview { background: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 1.25rem; }
      .field { display: flex; flex-direction: column; gap: 0.3rem; margin-bottom: 1rem; }
      .field label { font-weight: 600; font-size: 0.85rem; }
      .field input { padding: 0.5rem 0.7rem; background: #0f172a; color: #f8fafc; border: 1px solid #334155; border-radius: 6px; max-width: 200px; }
      .field small, .note { color: #94a3b8; font-size: 0.75rem; }
      .invalid { color: #fca5a5; font-size: 0.8rem; }
      .btn { background: #6366f1; border: 1px solid #6366f1; color: #fff; border-radius: 6px; padding: 0.5rem 1rem; cursor: pointer; }
      .btn:disabled { opacity: 0.5; cursor: not-allowed; }
      .preview h3 { margin: 0 0 0.75rem; font-size: 1rem; }
      .preview ul { margin: 0 0 0.75rem; padding-left: 1.1rem; color: #cbd5e1; font-size: 0.85rem; }
      @media (max-width: 800px) { :host { grid-template-columns: 1fr; } }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminRulesComponent {
  private readonly store = inject(Store);
  private readonly fb = inject(FormBuilder);

  readonly saving$ = this.store.select(selectAdminIsSaving);
  readonly settings = toSignal(this.store.select(selectSettings), { initialValue: null });

  readonly form = this.fb.nonNullable.group({
    streakBonusPerDay: [0.05, [Validators.required, Validators.min(0), Validators.max(0.5)]],
    maxStreakDays: [10, [Validators.required, Validators.min(1), Validators.max(60), Validators.pattern(/^\d+$/)]],
    levelFactor: [0.1, [Validators.required, Validators.min(0.01), Validators.max(1)]],
  });

  private readonly values = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  });

  constructor() {
    effect(() => {
      const settings = this.settings();
      if (settings) {
        this.form.reset(settings);
      }
    });
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe();
  }

  private current(): GamificationSettings {
    const v = { ...this.form.getRawValue(), ...this.values() };
    return {
      streakBonusPerDay: Number(v.streakBonusPerDay),
      maxStreakDays: Number(v.maxStreakDays),
      levelFactor: Number(v.levelFactor),
    };
  }

  multiplier(streak: number): number {
    return streakMultiplier(streak, this.current());
  }

  xpFor(level: number): number {
    return xpForLevel(level, this.current().levelFactor);
  }

  levelAt(xp: number): number {
    return levelForXp(xp, this.current().levelFactor);
  }

  save(): void {
    if (this.form.invalid) return;
    this.store.dispatch(AdminPageActions.saveSettings({ settings: this.current() }));
  }
}
