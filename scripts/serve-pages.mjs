import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const basePath = '/AngularVoc';
const root = resolve('dist/angular-voc/browser');
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === basePath) {
    res.writeHead(301, { Location: basePath + '/' }).end();
    return;
  }
  if (!url.pathname.startsWith(basePath + '/')) {
    res.writeHead(404).end();
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname.slice(basePath.length));
  } catch {
    res.writeHead(400).end();
    return;
  }

  const path = resolve(root, '.' + pathname);
  if (path !== root && !path.startsWith(root + sep)) {
    res.writeHead(403).end();
    return;
  }

  try {
    const file = (await stat(path)).isDirectory() ? resolve(path, 'index.html') : path;
    const body = await readFile(file);
    res.writeHead(200, {
      'Content-Type': types[extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    }).end(body);
  } catch {
    // GitHub Pages serves 404.html for deep links, retaining the 404 status.
    const fallback = await readFile(resolve(root, '404.html')).catch(() => undefined);
    res.writeHead(404, { 'Content-Type': fallback ? 'text/html' : 'text/plain' });
    res.end(fallback ?? 'Not found');
  }
}).listen(4173, '127.0.0.1', () => console.log('Pages preview: http://127.0.0.1:4173' + basePath + '/'));
