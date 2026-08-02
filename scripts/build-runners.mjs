import { spawnSync } from 'node:child_process';

const docker = process.platform === 'win32' ? 'docker.exe' : 'docker';
const result = spawnSync(docker, ['build', '--tag', 'codeforge-runner:latest', 'apps/judge'], {
  stdio: 'inherit',
});

process.exit(result.status ?? 1);
