// Minimal static file server (Node) - serves files from current directory
// Usage: node serve.js
const http = require('http');
const fs = require('fs');
const path = require('path');
const port = 5500;
const host = '0.0.0.0';

const mime = {
  '.html':'text/html', '.htm':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json',
  '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.gif':'image/gif', '.svg':'image/svg+xml', '.txt':'text/plain'
};

const server = http.createServer((req, res) => {
  let reqPath = decodeURIComponent(req.url.split('?')[0]);
  if (reqPath === '/') reqPath = '/index.html';
  const filePath = path.join(process.cwd(), reqPath);
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, {'Content-Type':'text/plain'});
      res.end('404 Not Found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const type = mime[ext] || 'application/octet-stream';
    res.writeHead(200, {'Content-Type': type});
    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
    stream.on('error', () => {
      res.writeHead(500, {'Content-Type':'text/plain'});
      res.end('500 Internal Server Error');
    });
  });
});

server.on('error', (e) => {
  console.error('Server error:', e.message);
});

server.listen(port, () => {
  console.log(`Static server listening at http://localhost:${port}/ (all interfaces)`);
});