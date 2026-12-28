// Serves the built dashboard on localhost and forwards /api/* to the FedHeal servers,
// so the desktop app needs no CORS changes on the backend.
const http = require("http"), https = require("https"), fs = require("fs"), path = require("path");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };

function createServer(uiDir, server) {
  const root = path.resolve(uiDir);
  return http.createServer((req, res) => {
    // Refuse other host names (blocks DNS rebinding from web pages).
    if (!/^(localhost|127\.0\.0\.1):\d+$/.test(req.headers.host || "")) return res.writeHead(403).end();
    if (req.url.startsWith("/api/")) {
      const url = new URL(server.replace(/\/$/, "") + req.url);
      const headers = { ...req.headers, host: url.host };
      delete headers.origin;
      delete headers.referer;
      const up = (url.protocol === "https:" ? https : http).request(url, { method: req.method, headers }, (r) => {
        res.writeHead(r.statusCode, r.headers);
        r.pipe(res);
      });
      up.on("error", () => {
        res.writeHead(502, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ detail: `Cannot reach the FedHeal server at ${server}` }));
      });
      return req.pipe(up);
    }
    let file = path.join(root, path.normalize(req.url.split("?")[0]));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory())
      file = path.join(root, "index.html");
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  });
}
module.exports = { createServer };
