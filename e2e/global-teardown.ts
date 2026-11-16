import { execFileSync } from 'node:child_process';
import path from 'node:path';

/** Borra los usuarios e2e_*@test.local y todo lo que cuelga de ellos. */
export default function globalTeardown(): void {
  const backendDir = path.resolve(__dirname, '..', '..', 'gamijira_backend');
  const output = execFileSync('node', ['scripts/cleanup-e2e.mjs'], {
    cwd: backendDir,
    encoding: 'utf-8',
    env: { ...process.env, NODE_NO_WARNINGS: '1' },
  });
  console.log(`[e2e teardown] ${output.trim()}`);
}
