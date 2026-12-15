import { createServer } from 'node:http';
import { createReadStream, mkdtempSync, rmSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildOnline } from './tools/build-online.mjs';
import { buildOffline } from './tools/build-offline.mjs';
import { buildExperience } from './tools/build-experience.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), 'dist');
const built = mkdtempSync(join(tmpdir(), 'yushi-preview-'));
process.once('exit', () => rmSync(built, {recursive: true, force: true}));
process.once('SIGINT', () => process.exit(130));
process.once('SIGTERM', () => process.exit(143));
await buildOnline(built);

const port = Number(process.env.PORT || 8776);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.geojson': 'application/geo+json', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };

const server = createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (path === '/offline.html' || path === '/experiences/offline.html') {
      response.writeHead(200, { 'Content-Type': types['.html'] });
      response.end(path === '/offline.html' ? buildOffline() : buildExperience());
      return;
    }
    const name = path === '/' || path === '/experiences/' ? path + 'index.html' : path;
    const directory = name === '/index.html' || name === '/experiences/index.html' || name.startsWith('/boot/') ? built : root;
    const file = resolve(directory, '.' + name);
    if (!file.startsWith(directory + sep) || !(await stat(file)).isFile()) throw new Error('Missing file');
    response.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
    createReadStream(file).on('error', () => response.destroy()).pipe(response);
  } catch {
    response.writeHead(404).end();
  }
});
server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? '该端口已在使用。可修改 PORT 环境变量。' : error.message);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => console.log('舆时 · http://127.0.0.1:' + server.address().port));
