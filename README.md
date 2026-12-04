# GamiJira — Frontend (Angular 22 + NgRx + Chart.js)

Plataforma SaaS gamificada para organizar y cumplir actividades individuales y en equipo, con gestión de proyectos, panel ejecutivo de reportes analíticos y consola de administración.

## Stack Tecnológico
- **Framework:** Angular 22 Standalone Components (`ChangeDetectionStrategy.OnPush`)
- **Estado Global (Redux):** NgRx (`@ngrx/store`, `@ngrx/effects`, `@ngrx/entity`, `@ngrx/store-devtools`), incluyendo el slice `ui` persistido en `localStorage` (tema oscuro/claro, colapso del sidebar y modo lista/rejilla de proyectos).
- **Visualización de Datos:** Chart.js 4 (envolturas reactivas con tema sincronizado mediante `chart-theme.ts` y destrucción limpia de canvas).
- **Sistema de Diseño:** Tokens CSS globales (`src/styles/tokens.css`, `base.css`, `utilities.css`) con soporte de **Tema Oscuro** (`#0b0c0e` / `#111214`) y **Tema Claro**, escala tipográfica de 7 pasos con base de `13px`, números tabulares (`.num`), iconos `lucide-angular` a `16px` y arquitectura `AppShell` + `Sidebar` colapsable + `PageHeader`.
- **Testing:** Vitest (`@angular/build:unit-test`) y Playwright E2E.

## Requisitos Previos
- Node.js 20+
- Yarn 4 (incluido vía Corepack / `.yarnrc.yml`)
- Backend de GamiJira (`gamijira_backend`) corriendo en `http://localhost:3000`

## Instalación y Ejecución

1. Instalar dependencias:
   ```bash
   yarn install
   ```

2. Levantar el servidor de desarrollo (incluye proxy automático de `/api` hacia `http://localhost:3000` mediante `proxy.conf.json`):
   ```bash
   yarn start
   ```
   La aplicación estará disponible en `http://localhost:4200/`.

## Scripts Disponibles

- `yarn start` — Inicia el servidor de desarrollo con proxy hacia el backend.
- `yarn build` — Compila el bundle de producción en `dist/gamijira`.
- `yarn test --watch=false` — Ejecuta la suite completa de pruebas unitarias con Vitest (`208` tests en `56` suites).
- `yarn e2e` — Pruebas end to end con Playwright (47 pruebas: auth, proyectos y roles, actividades y economía, tienda, enfoque, perfil, reportes y admin, más una aventura completa).

## Integración continua

`.github/workflows/ci.yml` se ejecuta en cada pull request y en cada push a `master`: `yarn install --immutable`, build de producción (`yarn build`) y las pruebas unitarias (`yarn test --watch=false`).

Los recorridos Playwright (`yarn e2e`) **no** corren en CI: necesitan el repositorio `gamijira_backend` al lado y una base de datos. Se ejecutan a mano antes de presentar o de integrar cambios grandes.

## Prueba end to end (Playwright)

`yarn e2e` ejecuta en un navegador real, contra el backend y Postgres reales, estos archivos de `e2e/`: `01-auth` (validaciones, duplicados, guardas de ruta, sesión), `02-proyectos-y-roles` (crear/editar/archivar, filtro, vistas, permisos de dueño/miembro/visor), `03-actividades-y-economia` (crear, completar, anti-farming, doble completado 409, tablero, misiones, pacto, Boss), `04-tienda-avatar-enfoque` (compra, nivel y saldo insuficientes, equipar, avatar, recompensas propias y su aislamiento, enfoque, día de descanso, Kibo y campamento), `05-perfil-reportes-admin` (ficha y libro, reportes, descanso excusado, avatares de miembros, administración) y `aventura-completa` (un recorrido de punta a punta). Cada prueba crea sus propios usuarios y comprueba, donde aplica, que `SUM(libro) = saldo`. Antes de correr se cargan los datos demo (`e2e/global-setup.ts` ejecuta `scripts/seed-demo.mjs`; la base necesita la extensión `pgcrypto`). `../gamijira_backend/scripts/e2e-db.mjs` ofrece atajos que la interfaz no da a propósito (dar monedas, subir de nivel, envejecer tareas, registrar un descanso pasado). Guarda capturas en `e2e/screenshots/`.

- Usa la base definida en `../gamijira_backend/.env` y **crea datos de prueba** (usuarios `e2e_*@test.local`). Al terminar, `e2e/global-teardown.ts` los borra con `../gamijira_backend/scripts/cleanup-e2e.mjs`.
- Levanta el backend y el frontend por su cuenta (o reutiliza los que ya estén arriba) en los puertos `3001` y `4201`, para no chocar con otros servicios en `3000`/`4200`. Se pueden cambiar con `E2E_API_PORT` y `E2E_WEB_PORT`.

## Navegación por rol

El `AppShell` (sidebar + header contextual) muestra una navegación distinta según el rol:

- **Jugador (`USER`):** Proyectos, Mis Tareas del Día, accesos rápidos a proyectos recientes y un bloque de progreso con nivel, barra de XP hasta el siguiente nivel y racha.
- **Administrador (`SUPER_ADMIN`):** solo la sección de Administración y Estadísticas. `nonAdminGuard` le impide abrir las rutas de jugador.

## Tablero kanban

En el workspace de un proyecto, la pestaña **Tablero** (`data-testid="tab-board"`) muestra una columna por estado: Pendiente, En progreso, En revisión y Completada. Cada tarjeta se mueve arrastrándola o con un selector accesible (`kanban-move-select`) y el cambio se guarda en el servidor (`PATCH .../status`). Soltar una tarjeta en Completada la completa y otorga XP; las completadas quedan bloqueadas (no se pueden arrastrar). Una tarjeta queda bloqueada, sin arrastre ni selector, cuando el usuario no puede moverla: rol `VIEWER`, o actividad asignada a otra persona sin ser el dueño del proyecto.

## Ver y adelantar tareas de días siguientes

"Mis Tareas del Día" y el workspace del proyecto (lista y tablero) tienen una tira de días (`app-day-strip`, `data-testid="day-strip"`): Hoy, Mañana y hasta 7 días por delante. Al elegir un día se cargan sus ocurrencias, y completarlas o moverlas en el tablero usa esa fecha. Una tarea adelantada da su XP y monedas en el momento y cuenta para la racha de hoy; el backend rechaza fechas más lejanas o en las que la actividad no está programada. En el workspace, el filtro que antes se llamaba "Hoy" ahora se llama "Todas", porque muestra todas las tareas del día elegido.

## Administración (`/admin/*`)

Exclusiva para usuarios `SUPER_ADMIN` (`adminGuard`; `nonAdminGuard` separa las rutas de jugador). Sus cuatro secciones operan como rutas hijas bajo el `AppShell` con estado en NgRx (`features/admin/state`):

- **Estadísticas (`/admin/stats`):** KPIs globales de plataforma y tablas densas de Top Usuarios por XP y Proyectos más Activos.
- **Usuarios (`/admin/users`):** tabla densa con nivel, XP y racha; ajustar XP con motivo auditado y dar o quitar el rol de administrador.
- **Actividades (`/admin/activities`):** edición en celda del XP base de cualquier actividad.
- **Reglas (`/admin/rules`):** bono de XP por día de racha, días con bono máximo y factor de nivel, con vista previa en vivo.

## Fechas

Toda fecha de negocio ("hoy", fecha límite, rangos de reportes) se maneja en **UTC** (`YYYY-MM-DD`), igual que el backend. El helper `todayUtc()` está en `src/app/core/utils/date.utils.ts`.
