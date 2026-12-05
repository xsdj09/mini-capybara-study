// Tiny local server for the test page (browsers will not load modules from file://).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const files = new Map([
  ['/', ['test.html', 'text/html']],
  ['/test.html', ['test.html', 'text/html']],
  ['/page.js', ['page.js', 'text/javascript']],
  ...['index', 'game', 'deck', 'storage'].map((n) => [`/src/${n}.js`, [`src/${n}.js`, 'text/javascript']]),
]);
const port = Number(process.env.PORT) || 8123;

createServer(async (req, res) => {
  const entry = files.get(req.url.split('?')[0]);
  if (!entry) return res.writeHead(404).end('Not found');
  res.writeHead(200, { 'Content-Type': `${entry[1]}; charset=utf-8`, 'Cache-Control': 'no-store' });
  res.end(await readFile(new URL(entry[0], import.meta.url)));
}).listen(port, '127.0.0.1', () => console.log(`Test page: http://localhost:${port}`));
