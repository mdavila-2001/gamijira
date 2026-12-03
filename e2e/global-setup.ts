import { execFileSync } from 'node:child_process';
import path from 'node:path';

/**
 * Carga los datos de demostración (demo.*@gamijira.demo: administrador, jugadores y un visor) para las pruebas
 * que leen datos ya cargados: reportes, administración y permisos. Es idempotente: reemplaza lo anterior.
 */
export default function globalSetup(): void {
  const backendDir = path.resolve(__dirname, '..', '..', 'gamijira_backend');
  const output = execFileSync('node', ['scripts/seed-demo.mjs'], {
    cwd: backendDir,
    encoding: 'utf-8',
    env: { ...process.env, NODE_NO_WARNINGS: '1' },
  });
  console.log(`[e2e setup] ${output.split('\n')[0]}`);
}
