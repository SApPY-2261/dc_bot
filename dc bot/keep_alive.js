// keep_alive.js
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT || process.env.PORT_KEEP_ALIVE || 8080);

const server = http.createServer((req, res) => {
  try {
    const indexPath = path.join(__dirname, 'index.html');
    if (fs.existsSync(indexPath)) {
      const html = fs.readFileSync(indexPath, 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(html);
    } else {
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end("I'm alive");
    }
    // keep minimal logging
    // console.log(`keep_alive request: ${req.url}`);
  } catch (err) {
    console.error('keep_alive handler error:', err && err.stack ? err.stack : err);
    try {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('error');
    } catch (_) {}
  }
});

server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    console.warn(`keep_alive: port ${PORT} already in use; skipping keep-alive listener.`);
    return;
  }
  console.error('keep_alive server error:', err && err.stack ? err.stack : err);
});

server.listen(PORT, () => {
  console.log(`keep_alive listening on ${PORT}`);
});