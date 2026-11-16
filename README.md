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

## Casos de Uso Cubiertos
1. **Autenticación (`/auth/login`, `/auth/register`):** Inicio de sesión y registro con JWT, guards e interceptor HTTP.
2. **Gestión de Proyectos (`/projects`):** Creación de proyectos, visualización de progreso y vinculación de miembros (`OWNER`, `MEMBER`, `VIEWER`).
3. **Actividades Únicas y Recurrentes (`/projects/:id/activities`, `/my-activities`):** Creación de tareas `ONCE` y hábitos `RECURRING` (`DAILY`, `WEEKDAYS`, `WEEKLY` con selector de días), completado con cálculo de XP, rachas y subida de nivel.
4. **Reportes Analíticos (`/projects/:id/reports`):** Tarjetas KPI, gráfica de línea de tendencia con doble eje Y (Actividades vs XP), gráfica de dona de distribución de estados y gráfica de barras de contribución por miembro.
