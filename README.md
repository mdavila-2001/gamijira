# GamiJira — Frontend (Angular + NgRx + Chart.js)

Plataforma gamificada para organizar y cumplir actividades individuales y en equipo, con gestión de proyectos y panel de reportes analíticos interactivos.

## Stack Tecnológico
- **Framework:** Angular Standalone Components (`ChangeDetectionStrategy.OnPush`)
- **Estado Global (Redux):** NgRx (`@ngrx/store`, `@ngrx/effects`, `@ngrx/entity`, `@ngrx/store-devtools`)
- **Visualización de Datos:** Chart.js 4 (Dumb Wrappers reactivos con destrucción limpia de canvas)
- **Sistema de Diseño:** Componentes Atómicos (`atoms`, `molecules`, `organisms`) en paleta oscura Flat UI (`#0F172A`, `#1E293B`, `#334155`)
- **Testing:** Vitest (`@angular/build:unit-test`)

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
- `yarn test --watch=false` — Ejecuta la suite completa de pruebas unitarias con Vitest.
- `yarn e2e` — Prueba end to end con Playwright (ver más abajo).

## Prueba end to end (Playwright)

`yarn e2e` recorre la aplicación en un navegador real: registro e inicio de sesión con correo, crear/editar/archivar proyecto, vincular miembros, crear actividades (única, diaria y semanal), pestaña Programación, completar actividades como dueño y miembro, XP solo para administradores y reportes (gráficos y XP total sin multiplicar por miembros). Guarda capturas en `e2e/screenshots/`.

- Usa la base definida en `../gamijira_backend/.env` y **crea datos de prueba** (usuarios `e2e_*@test.local`). Al terminar, `e2e/global-teardown.ts` los borra con `../gamijira_backend/scripts/cleanup-e2e.mjs`.
- Levanta el backend y el frontend por su cuenta (o reutiliza los que ya estén arriba) en los puertos `3001` y `4201`, para no chocar con otros servicios en `3000`/`4200`. Se pueden cambiar con `E2E_API_PORT` y `E2E_WEB_PORT`.
- La primera vez: `yarn playwright install chromium`.
- El administrador de la prueba es un usuario `e2e_*` promovido con `scripts/promote-admin.mjs`; no se usa ninguna cuenta real.

## Administración (`/admin`)

Visible en la barra superior solo para usuarios `SUPER_ADMIN` (guard `adminGuard`; el backend vuelve a validar el rol en cada llamada). Tiene tres pestañas, con su estado en NgRx (`features/admin/state`):

- **Usuarios:** listado con nivel, XP y racha; ajustar XP con motivo (queda auditado) y dar o quitar el rol de administrador.
- **Actividades:** editar el XP base de cualquier actividad de cualquier proyecto.
- **Reglas:** bono de XP por día de racha, días de racha con bono máximo y factor de nivel, con vista previa del efecto. Son reglas globales.

## Fechas

Toda fecha de negocio ("hoy", fecha límite, rangos de reportes) se maneja en **UTC** (`YYYY-MM-DD`), igual que el backend. El helper `todayUtc()` está en `src/app/core/utils/date.utils.ts`.

## Casos de Uso Cubiertos
1. **Autenticación (`/auth/login`, `/auth/register`):** Inicio de sesión y registro con JWT, guards e interceptor HTTP.
2. **Gestión de Proyectos (`/projects`):** Creación, edición y archivado de proyectos (solo el dueño), visualización de progreso y vinculación de miembros (`OWNER`, `MEMBER`, `VIEWER`) con buscador de usuarios (mínimo 2 caracteres).
3. **Actividades Únicas y Recurrentes (`/projects/:id/activities`, `/my-activities`):** Creación de tareas `ONCE` y hábitos `RECURRING` (`DAILY`, `WEEKDAYS`, `WEEKLY` con selector de días), completado con cálculo de XP, rachas y subida de nivel.
4. **Reportes Analíticos (`/projects/:id/reports`):** Tarjetas KPI, gráfica de línea de tendencia con doble eje Y (Actividades vs XP), gráfica de dona de distribución de estados y gráfica de barras de contribución por miembro y gráfica de barras apiladas con el **avance de cada actividad** (completadas / en progreso / pendientes).
