import { createServer } from 'node:http';
import { createReadStream, mkdtempSync, rmSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { buildOnline } from './tools/build-online.mjs';
import { buildOffline } from './tools/build-offline.mjs';
import { mapAssets } from './tools/build-site.mjs';

const assets = mapAssets();
const built = mkdtempSync(join(tmpdir(), 'yushi-preview-'));
process.once('exit', () => rmSync(built, {recursive: true, force: true}));
process.once('SIGINT', () => process.exit(130));
process.once('SIGTERM', () => process.exit(143));
await buildOnline(built);

const port = Number(process.env.PORT || 8776);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2' };

const server = createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (path === '/offline.html') {
      response.writeHead(200, { 'Content-Type': types['.html'] });
      response.end(buildOffline());
      return;
    }
    if (path === '/experiences') {
      response.writeHead(302, {Location:'./experiences/' + new URL(request.url, 'http://localhost').search}).end();
      return;
    }
    const name = path === '/' || path === '/experiences/' ? path + 'index.html' : path;
    const asset = assets.get(name.slice(1));
    const file = asset || resolve(built, '.' + name);
    if ((!asset && !file.startsWith(built + sep)) || !(await stat(file)).isFile()) throw new Error('Missing file');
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
