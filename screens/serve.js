// Local server. Serves these screens and logic/src, nothing else.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const types = { html: 'text/html', js: 'text/javascript', css: 'text/css' };
const allowed = [
  ...['index.html', 'styles.css', 'app.js', 'flow.js'].map((f) => `/screens/${f}`),
  ...['dom', 'title', 'your-cards', 'goose-question', 'closing'].map((f) => `/screens/views/${f}.js`),
  ...['index', 'game', 'deck', 'storage'].map((f) => `/logic/src/${f}.js`),
];
const root = new URL('../', import.meta.url);
const port = Number(process.env.PORT) || 8124;

createServer(async (req, res) => {
  let path = req.url.split('?')[0];
  if (path === '/' || path === '/screens') return res.writeHead(302, { Location: '/screens/' }).end();
  if (path === '/screens/') path = '/screens/index.html';
  if (!allowed.includes(path)) return res.writeHead(404).end('Not found');
  try {
    const body = await readFile(new URL(path.slice(1), root));
    res.writeHead(200, { 'Content-Type': `${types[path.split('.').pop()]}; charset=utf-8`, 'Cache-Control': 'no-store' });
    res.end(body);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`Screens: http://localhost:${port}/screens/`));
