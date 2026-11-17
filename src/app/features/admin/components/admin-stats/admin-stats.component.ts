import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectStats } from '../../state/admin.feature';

@Component({
  selector: 'app-admin-stats',
  standalone: true,
  imports: [AsyncPipe],
  template: `
    @if (stats$ | async; as s) {
      <section class="stats-grid" data-testid="admin-stats-kpis">
        <article class="kpi-card">
          <span class="kpi-label">Usuarios</span>
          <strong class="kpi-value">{{ s.activeUsers }} / {{ s.totalUsers }}</strong>
          <span class="kpi-sub">Activos · {{ s.superAdmins }} admin(s)</span>
        </article>

        <article class="kpi-card">
          <span class="kpi-label">Proyectos</span>
          <strong class="kpi-value">{{ s.activeProjects }} / {{ s.totalProjects }}</strong>
          <span class="kpi-sub">Activos de {{ s.totalProjects }} totales</span>
        </article>

        <article class="kpi-card">
          <span class="kpi-label">Actividades</span>
          <strong class="kpi-value">{{ s.totalActivities }}</strong>
          <span class="kpi-sub">{{ s.onceActivities }} únicas · {{ s.recurringActivities }} recurrentes</span>
        </article>

        <article class="kpi-card">
          <span class="kpi-label">Completaciones</span>
          <strong class="kpi-value">{{ s.totalCompletions }}</strong>
          <span class="kpi-sub">{{ s.completionsLast7Days }} en los últimos 7 días</span>
        </article>

        <article class="kpi-card">
          <span class="kpi-label">XP Total Otorgado</span>
          <strong class="kpi-value">{{ s.totalXpAwarded }} XP</strong>
          <span class="kpi-sub">Nivel promedio: {{ s.averageLevel }}</span>
        </article>

        <article class="kpi-card">
          <span class="kpi-label">Racha Máxima</span>
          <strong class="kpi-value">{{ s.maxStreak }}d</strong>
          <span class="kpi-sub">Mejor racha entre jugadores</span>
        </article>
      </section>

      <div class="tables-grid">
        <section class="panel" data-testid="admin-stats-top-users">
          <h2>Top Usuarios por XP</h2>
          @if (s.topUsers.length === 0) {
            <p class="empty">Aún no hay jugadores registrados.</p>
          } @else {
            <table>
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Nivel</th>
                  <th>Racha</th>
                  <th>XP</th>
                </tr>
              </thead>
              <tbody>
                @for (u of s.topUsers; track u.id) {
                  <tr>
                    <td>
                      <div class="primary">{{ u.firstName }} {{ u.paternalSurname }}</div>
                      <div class="secondary">&#64;{{ u.username }}</div>
                    </td>
                    <td>Nv. {{ u.currentLevel }}</td>
                    <td>{{ u.currentStreak }}d</td>
                    <td class="highlight">{{ u.totalXp }} XP</td>
                  </tr>
                }
              </tbody>
            </table>
          }
        </section>

        <section class="panel" data-testid="admin-stats-top-projects">
          <h2>Proyectos más Activos</h2>
          @if (s.topProjects.length === 0) {
            <p class="empty">Aún no hay proyectos activos.</p>
          } @else {
            <table>
              <thead>
                <tr>
                  <th>Proyecto</th>
                  <th>Actividades</th>
                  <th>Completadas</th>
                </tr>
              </thead>
              <tbody>
                @for (p of s.topProjects; track p.id) {
                  <tr>
                    <td class="primary">{{ p.name }}</td>
                    <td>{{ p.totalActivities }}</td>
                    <td class="highlight">{{ p.completedLogs }}</td>
                  </tr>
                }
              </tbody>
            </table>
          }
        </section>
      </div>
    } @else {
      <p class="empty">No hay estadísticas disponibles.</p>
    }
  `,
  styles: [
    `
      .stats-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
      }
      .kpi-card {
        background: #1e293b;
        border: 1px solid #334155;
        border-radius: 8px;
        padding: 1rem 1.25rem;
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
      }
      .kpi-label {
        font-size: 0.8rem;
        color: #94a3b8;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .kpi-value {
        font-size: 1.5rem;
        font-weight: 700;
        color: #f8fafc;
      }
      .kpi-sub {
        font-size: 0.8rem;
        color: #94a3b8;
      }
      .tables-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
        gap: 1rem;
        margin-top: 1.25rem;
      }
      .panel {
        background: #1e293b;
        border: 1px solid #334155;
        border-radius: 8px;
        padding: 1.25rem;
      }
      .panel h2 {
        margin: 0 0 0.85rem;
        font-size: 1.05rem;
        color: #f8fafc;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.875rem;
      }
      th {
        text-align: left;
        color: #94a3b8;
        font-weight: 600;
        padding: 0.5rem 0.4rem;
        border-bottom: 1px solid #334155;
      }
      td {
        padding: 0.6rem 0.4rem;
        border-bottom: 1px solid #1f2937;
        color: #cbd5e1;
      }
      .primary {
        color: #f8fafc;
        font-weight: 500;
      }
      .secondary {
        font-size: 0.78rem;
        color: #94a3b8;
      }
      .highlight {
        color: #818cf8;
        font-weight: 600;
      }
      .empty {
        color: #94a3b8;
        font-size: 0.9rem;
        margin: 0.5rem 0;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminStatsComponent {
  private readonly store = inject(Store);
  readonly stats$ = this.store.select(selectStats);
}
