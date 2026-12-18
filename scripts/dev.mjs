import { spawn } from 'node:child_process';

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

const processes = [
  { name: 'SERVER', color: '\x1b[36m', args: ['run', 'dev:server'] },
  { name: 'CLIENT', color: '\x1b[35m', args: ['run', 'dev:client'] },
];

const children = [];

function prefixStream(stream, label, color) {
  let buffer = '';
  stream.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      if (line.length > 0) {
        process.stdout.write(`${color}[${label}]\x1b[0m ${line}\n`);
      }
    }
  });
}

for (const proc of processes) {
  const child = spawn(npmCmd, proc.args, {
    stdio: ['inherit', 'pipe', 'pipe'],
    shell: isWindows,
  });

  prefixStream(child.stdout, proc.name, proc.color);
  prefixStream(child.stderr, proc.name, '\x1b[31m');

  child.on('exit', (code) => {
    if (code !== null && code !== 0) {
      console.error(`[${proc.name}] exited with code ${code}`);
    }
  });

  children.push(child);
}

function shutdown() {
  for (const child of children) {
    if (!child.killed) {
      child.kill('SIGINT');
    }
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
