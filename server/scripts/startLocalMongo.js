/**
 * Start a local MongoDB 7 process for mostbenzcar_dev when nothing is already
 * listening on 127.0.0.1:27017. Data is stored in server/.mongo and kept
 * across restarts. This never connects to another agency's database.
 */
import fs from 'fs';
import net from 'net';
import path from 'path';
import { fileURLToPath } from 'url';
import { MongoMemoryServer } from 'mongodb-memory-server';

const serverDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = path.join(serverDir, '.mongo', 'mostbenzcar_dev');
const downloadDir = path.join(serverDir, '.mongo-binaries');
const PORT = 27017;

const portOpen = (port) => new Promise((resolve) => {
  const socket = net.connect({ port, host: '127.0.0.1' }, () => {
    socket.end();
    resolve(true);
  });
  socket.on('error', () => resolve(false));
});

if (await portOpen(PORT)) {
  console.log(`MongoDB already listening on 127.0.0.1:${PORT}`);
  process.exit(0);
}

fs.mkdirSync(dataDir, { recursive: true });
fs.mkdirSync(downloadDir, { recursive: true });

const mongod = await MongoMemoryServer.create({
  binary: {
    version: '7.0.14',
    downloadDir,
  },
  instance: {
    port: PORT,
    ip: '127.0.0.1',
    dbName: 'mostbenzcar_dev',
    dbPath: dataDir,
    storageEngine: 'wiredTiger',
  },
});

const uri = mongod.getUri('mostbenzcar_dev');
console.log(`Local MongoDB ready: ${uri}`);

let stopping = false;
const shutdown = async (signal) => {
  if (stopping) return;
  stopping = true;
  console.log(`[mongo] ${signal} received`);
  await mongod.stop(false);
  process.exit(0);
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
await new Promise(() => {});
