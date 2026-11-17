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
          <strong class="kpi-value num">{{ s.activeUsers }} / {{ s.totalUsers }}</strong>
          <span class="kpi-sub num">Activos · {{ s.superAdmins }} admin(s)</span>
        </article>

        <article class="kpi-card">
          <span class="kpi-label">Proyectos</span>
          <strong class="kpi-value num">{{ s.activeProjects }} / {{ s.totalProjects }}</strong>
          <span class="kpi-sub num">Activos de {{ s.totalProjects }} totales</span>
        </article>

        <article class="kpi-card">
          <span class="kpi-label">Actividades</span>
          <strong class="kpi-value num">{{ s.totalActivities }}</strong>
          <span class="kpi-sub num">{{ s.onceActivities }} únicas · {{ s.recurringActivities }} recurrentes</span>
        </article>

        <article class="kpi-card">
          <span class="kpi-label">Completaciones</span>
          <strong class="kpi-value num">{{ s.totalCompletions }}</strong>
          <span class="kpi-sub num">{{ s.completionsLast7Days }} en los últimos 7 días</span>
        </article>

        <article class="kpi-card">
          <span class="kpi-label">XP Total Otorgado</span>
          <strong class="kpi-value num">{{ s.totalXpAwarded }} XP</strong>
          <span class="kpi-sub num">Nivel promedio: {{ s.averageLevel }}</span>
        </article>

        <article class="kpi-card">
          <span class="kpi-label">Racha Máxima</span>
          <strong class="kpi-value num">{{ s.maxStreak }}d</strong>
          <span class="kpi-sub">Mejor racha entre jugadores</span>
        </article>
      </section>

      <div class="tables-grid">
        <section class="panel" data-testid="admin-stats-top-users">
          <div class="panel-head">
            <h2>Top Usuarios por XP</h2>
          </div>
          @if (s.topUsers.length === 0) {
            <p class="empty">Aún no hay jugadores registrados.</p>
          } @else {
            <table class="dense-table">
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th class="col-num">Nivel</th>
                  <th class="col-num">Racha</th>
                  <th class="col-num">XP</th>
                </tr>
              </thead>
              <tbody>
                @for (u of s.topUsers; track u.id) {
                  <tr>
                    <td>
                      <span class="primary">{{ u.firstName }} {{ u.paternalSurname }}</span>
                      <span class="secondary">&#64;{{ u.username }}</span>
                    </td>
                    <td class="col-num">Nv. {{ u.currentLevel }}</td>
                    <td class="col-num">{{ u.currentStreak }}d</td>
                    <td class="col-num highlight">{{ u.totalXp }} XP</td>
                  </tr>
                }
              </tbody>
            </table>
          }
        </section>

        <section class="panel" data-testid="admin-stats-top-projects">
          <div class="panel-head">
            <h2>Proyectos más Activos</h2>
          </div>
          @if (s.topProjects.length === 0) {
            <p class="empty">Aún no hay proyectos activos.</p>
          } @else {
            <table class="dense-table">
              <thead>
                <tr>
                  <th>Proyecto</th>
                  <th class="col-num">Actividades</th>
                  <th class="col-num">Completadas</th>
                </tr>
              </thead>
              <tbody>
                @for (p of s.topProjects; track p.id) {
                  <tr>
                    <td class="primary">{{ p.name }}</td>
                    <td class="col-num">{{ p.totalActivities }}</td>
                    <td class="col-num highlight">{{ p.completedLogs }}</td>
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
  styleUrl: './admin-stats.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminStatsComponent {
  private readonly store = inject(Store);
  readonly stats$ = this.store.select(selectStats);
}
