import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';

mkdirSync('release', { recursive: true });
const result = spawnSync('go', [
  'build', '-trimpath', '-buildvcs=false', '-ldflags=-s -w',
  '-o', 'release/TaskManager-windows-x64.exe', '.',
], {
  env: { ...process.env, CGO_ENABLED: '0', GOOS: 'windows', GOARCH: 'amd64' },
  stdio: 'inherit',
});
if (result.error) console.error(result.error.message);
process.exitCode = result.status ?? 1;
