// Local test server: node tools/serve.js  →  http://localhost:5173/
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json', '.svg': 'image/svg+xml', '.wav': 'audio/wav' };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, path.normalize(p));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.statusCode = 404; return res.end('not found'); }
  res.setHeader('content-type', (types[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  fs.createReadStream(f).pipe(res);
}).listen(5173, () => console.log('http://localhost:5173/'));
