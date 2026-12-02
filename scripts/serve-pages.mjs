import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
const root = resolve('dist/angular-voc/browser');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };
createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/AngularVoc') { res.writeHead(301, { Location: '/AngularVoc/' }); res.end(); return; }
  if (!url.pathname.startsWith('/AngularVoc/')) { res.writeHead(404); res.end(); return; }
  const path = resolve(root, '.' + decodeURIComponent(url.pathname.slice('/AngularVoc'.length)));
  if (path !== root && !path.startsWith(root + sep)) { res.writeHead(403); res.end(); return; }
  try {
    const file = (await stat(path)).isDirectory() ? resolve(path, 'index.html') : path;
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(body);
  } catch {
    // GitHub Pages serves 404.html for deep links, retaining the 404 status.
    res.writeHead(404, { 'Content-Type': 'text/html' });
    res.end(await readFile(resolve(root, '404.html')));
  }
}).listen(4173, '127.0.0.1', () => console.log('Pages preview: http://127.0.0.1:4173/AngularVoc/'));
