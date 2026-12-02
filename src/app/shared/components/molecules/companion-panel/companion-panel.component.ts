import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CompanionMood } from '../../../../core/models/companion.model';
import { CompanionAvatarComponent } from '../../atoms/companion-avatar/companion-avatar.component';
import { IconComponent } from '../../atoms/icon/icon.component';

/** Kibo en la barra lateral: su ánimo, una línea de contexto y el acceso al enfoque. Presentacional puro. */
@Component({
  selector: 'app-companion-panel',
  standalone: true,
  imports: [CompanionAvatarComponent, IconComponent, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="panel" [class.collapsed]="collapsed" data-testid="companion-panel" aria-label="Kibo, tu compañero">
      <app-companion-avatar [mood]="mood" [size]="collapsed ? 32 : 48" />
      @if (!collapsed) {
        <div class="body">
          <p class="message pixel-dialog" data-testid="companion-message">{{ message }}</p>
          @if (activeFocusId) {
            <a class="action" [routerLink]="['/focus', activeFocusId]" data-testid="focus-resume">
              <app-icon name="clock" [size]="14" /> Volver al enfoque
            </a>
          } @else {
            <button type="button" class="action" data-testid="focus-start" (click)="startFocus.emit()">
              <app-icon name="clock" [size]="14" /> Iniciar enfoque de 25 min
            </button>
          }
          <a class="action quiet" routerLink="/focus/camp" data-testid="camp-link">
            <app-icon name="moon" [size]="14" /> Cerrar jornada
          </a>
        </div>
      }
    </section>
  `,
  styles: [
    `
      .panel { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); background: var(--bg-elevated); }
      .panel.collapsed { justify-content: center; padding: var(--space-2); }
      .body { display: flex; flex-direction: column; gap: var(--space-2); min-width: 0; }
      .message { margin: 2px; padding: var(--space-2); font-size: var(--text-xs); line-height: 1.4; color: var(--text-primary); }
      .action { display: inline-flex; align-items: center; gap: var(--space-1); min-height: 32px; padding: 0 var(--space-2); border: 1px solid var(--border-default); border-radius: var(--radius-md); background: var(--bg-surface); color: var(--text-primary); font: inherit; font-size: var(--text-xs); text-decoration: none; cursor: pointer; align-self: flex-start; transition: background-color var(--dur-fast) var(--ease); }
      .action.quiet { background: transparent; color: var(--text-secondary); }
      .action:hover { background: var(--bg-hover); }
      .action:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
    `,
  ],
})
export class CompanionPanelComponent {
  @Input() mood: CompanionMood = 'CALM';
  @Input() message = '';
  @Input() collapsed = false;
  @Input() activeFocusId: string | null = null;
  @Output() startFocus = new EventEmitter<void>();
}
