import { spawn } from 'node:child_process';

const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const commands = [
  ['API', ['--workspace', 'api', 'run', 'start:dev']],
  ['WEB', ['--workspace', 'web', 'run', 'dev']],
];

const children = commands.map(([name, args]) => {
  const child = spawn(npmCommand, args, { stdio: 'inherit' });
  child.on('error', (error) => {
    console.error(`${name} failed to start: ${error.message}`);
    shutdown(1);
  });
  return child;
});

let shuttingDown = false;
function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  children.forEach((child) => child.kill('SIGTERM'));
  process.exit(exitCode);
}

process.on('SIGINT', () => shutdown());
process.on('SIGTERM', () => shutdown());

children.forEach((child) => {
  child.on('exit', (code) => {
    if (!shuttingDown && code !== 0) shutdown(code ?? 1);
  });
});
