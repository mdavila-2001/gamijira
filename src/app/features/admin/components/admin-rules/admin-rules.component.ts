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
      <div class="rules-layout">
        <form [formGroup]="form" (ngSubmit)="save()" class="rules-panel" novalidate>
          <div class="panel-head">
            <h3>Reglas de XP y monedas</h3>
          </div>

          <div class="panel-body">
            <div class="field">
              <label for="streakBonusPerDay">Bono de XP por día de racha</label>
              <input
                id="streakBonusPerDay"
                type="number"
                step="0.01"
                min="0"
                max="0.5"
                class="ui-input num"
                formControlName="streakBonusPerDay"
              />
              <small>0.05 equivale a +5 % por cada día de racha (máximo 0.5).</small>
            </div>

            <div class="field">
              <label for="maxStreakDays">Días de racha con bono máximo</label>
              <input
                id="maxStreakDays"
                type="number"
                step="1"
                min="1"
                max="60"
                class="ui-input num"
                formControlName="maxStreakDays"
              />
              <small>A partir de estos días el bono ya no sigue creciendo.</small>
            </div>

            <div class="field">
              <label for="levelFactor">Factor de nivel</label>
              <input
                id="levelFactor"
                type="number"
                step="0.01"
                min="0.01"
                max="1"
                class="ui-input num"
                formControlName="levelFactor"
              />
              <small>Nivel = parte entera de (factor × √XP) + 1. Un factor mayor sube de nivel más rápido.</small>
            </div>

            <div class="field">
              <label for="coinRate">Monedas por XP ganado</label>
              <input
                id="coinRate"
                type="number"
                step="0.1"
                min="0"
                max="5"
                class="ui-input num"
                formControlName="coinRate"
              />
              <small>0.5 da 1 moneda por cada 2 XP. Con 0 no se ganan monedas.</small>
            </div>

            <div class="field">
              <label for="dailyCoinCap">Tope diario de monedas</label>
              <input
                id="dailyCoinCap"
                type="number"
                step="10"
                min="0"
                max="10000"
                class="ui-input num"
                formControlName="dailyCoinCap"
              />
              <small>Máximo de monedas que una persona gana por día (UTC).</small>
            </div>

            <div class="field">
              <label for="minTaskAgeMinutes">Minutos mínimos de una tarea única</label>
              <input
                id="minTaskAgeMinutes"
                type="number"
                step="1"
                min="0"
                max="1440"
                class="ui-input num"
                formControlName="minTaskAgeMinutes"
              />
              <small>Una tarea única creada hace menos tiempo se completa sin XP ni monedas. Con 0 se desactiva.</small>
            </div>

            <div class="field">
              <label for="bossReward">Monedas por derrotar al Boss</label>
              <input
                id="bossReward"
                type="number"
                step="10"
                min="0"
                max="5000"
                class="ui-input num"
                formControlName="bossReward"
              />
              <small>Cofre que cobra cada integrante al derrotar al Boss semanal de un proyecto.</small>
            </div>

            @if (form.invalid) {
              <p class="invalid">
                Revisa los valores: bono 0–0.5, días 1–60, factor 0.01–1, monedas por XP 0–5, tope 0–10000,
                minutos 0–1440 y Boss 0–5000.
              </p>
            }

            <div class="form-footer">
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
            </div>
          </div>
        </form>

        <aside class="preview-panel" data-testid="rules-preview">
          <div class="panel-head">
            <h3>Vista previa</h3>
          </div>

          <div class="preview-tables">
            <div class="preview-block">
              <span class="block-label">Multiplicadores por racha</span>
              <ul class="preview-list num">
                @for (streak of [1, 5, 10]; track streak) {
                  <li>Racha de {{ streak }} {{ streak === 1 ? 'día' : 'días' }}: XP × {{ multiplier(streak) }}</li>
                }
              </ul>
            </div>

            <div class="preview-block">
              <span class="block-label">Umbrales de XP por nivel</span>
              <ul class="preview-list num">
                @for (level of [2, 5, 10]; track level) {
                  <li>Nivel {{ level }} desde {{ xpFor(level) }} XP</li>
                }
              </ul>
            </div>

            <p class="note num">100 XP = nivel {{ levelAt(100) }}, 1000 XP = nivel {{ levelAt(1000) }}</p>
          </div>
        </aside>
      </div>
    } @else {
      <p class="note" data-testid="rules-loading">Cargando reglas...</p>
    }
  `,
  styleUrl: './admin-rules.component.css',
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
    coinRate: [0.5, [Validators.required, Validators.min(0), Validators.max(5)]],
    dailyCoinCap: [200, [Validators.required, Validators.min(0), Validators.max(10000), Validators.pattern(/^\d+$/)]],
    minTaskAgeMinutes: [10, [Validators.required, Validators.min(0), Validators.max(1440), Validators.pattern(/^\d+$/)]],
    bossReward: [60, [Validators.required, Validators.min(0), Validators.max(5000), Validators.pattern(/^\d+$/)]],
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
      coinRate: Number(v.coinRate),
      dailyCoinCap: Number(v.dailyCoinCap),
      minTaskAgeMinutes: Number(v.minTaskAgeMinutes),
      bossReward: Number(v.bossReward),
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
