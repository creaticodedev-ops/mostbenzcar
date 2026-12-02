/**
 * Start local MongoDB, seed mostbenzcar_dev, the API, and the Vite app.
 * Safe to run again: existing data and passwords are kept.
 */
import { spawn } from 'node:child_process';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const serverDir = path.join(root, 'server');
const clientDir = path.join(root, 'client');
const children = [];

const portOpen = (port) => new Promise((resolve) => {
  const socket = net.connect({ port, host: '127.0.0.1' }, () => {
    socket.end();
    resolve(true);
  });
  socket.on('error', () => resolve(false));
});

const waitForPort = async (port, attempts = 90) => {
  for (let i = 0; i < attempts; i += 1) {
    if (await portOpen(port)) return true;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  return false;
};

const runNode = (script, args, cwd) => new Promise((resolve, reject) => {
  const child = spawn(process.execPath, [script, ...args], {
    cwd,
    stdio: 'inherit',
    env: process.env,
  });
  child.on('exit', (code) => {
    if (code === 0) resolve();
    else reject(new Error(`${path.basename(script)} exited ${code}`));
  });
});

const keepNode = (script, cwd) => {
  const child = spawn(process.execPath, [script], {
    cwd,
    stdio: 'inherit',
    env: process.env,
  });
  children.push(child);
  return child;
};

const stopChildren = () => {
  for (const child of children) {
    if (!child.killed) child.kill('SIGINT');
  }
};

process.on('SIGINT', () => {
  stopChildren();
  process.exit(0);
});
process.on('SIGTERM', () => {
  stopChildren();
  process.exit(0);
});

await runNode(path.join(serverDir, 'scripts', 'initLocalDev.js'), ['--prepare-only'], serverDir);

if (!(await portOpen(27017))) {
  keepNode(path.join(serverDir, 'scripts', 'startLocalMongo.js'), serverDir);
  const ready = await waitForPort(27017);
  if (!ready) {
    console.error('MongoDB did not start on 127.0.0.1:27017');
    stopChildren();
    process.exit(1);
  }
}

await runNode(path.join(serverDir, 'scripts', 'initLocalDev.js'), [], serverDir);

if (!(await portOpen(3000))) {
  keepNode(path.join(serverDir, 'server.js'), serverDir);
  const ready = await waitForPort(3000);
  if (!ready) {
    console.error('API did not start on port 3000');
    stopChildren();
    process.exit(1);
  }
}

if (!(await portOpen(5173))) {
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const child = spawn(npm, ['run', 'dev', '--', '--host', '127.0.0.1', '--port', '5173'], {
    cwd: clientDir,
    stdio: 'inherit',
    env: process.env,
    shell: process.platform === 'win32',
  });
  children.push(child);
}

console.log('MOST BENZ CAR local stack is starting.');
console.log('Site: http://127.0.0.1:5173/');
console.log('API:  http://127.0.0.1:3000/health');
console.log('Credentials: server/.dev-credentials.local');

await new Promise(() => {});
