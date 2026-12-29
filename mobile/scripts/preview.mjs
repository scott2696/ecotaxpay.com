// Testing only: serves the app's browser build and passes /api to a server on this computer, so nothing
// about the real server has to change.   node scripts/preview.mjs [port] [server]
import { createReadStream, existsSync, statSync } from "node:fs";
import http from "node:http";
import path from "node:path";

const port = Number(process.argv[2] ?? 3978);
const server = new URL(process.argv[3] ?? "http://localhost:3977");
if (!["localhost", "127.0.0.1"].includes(server.hostname)) throw new Error("Only a server on this computer");
const root = path.resolve(import.meta.dirname, "../dist");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".ttf": "font/ttf", ".json": "application/json", ".ico": "image/x-icon" };

http.createServer((req, res) => {
  const { pathname } = new URL(req.url, "http://x");
  if (pathname.startsWith("/api/")) {
    const up = http.request({ hostname: server.hostname, port: server.port, path: req.url, method: req.method, headers: { ...req.headers, host: server.host } }, (r) => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
    up.on("error", () => { res.writeHead(502); res.end(); });
    return void req.pipe(up);
  }
  let file = path.join(root, decodeURIComponent(pathname));
  if (!file.startsWith(root) || !existsSync(file) || statSync(file).isDirectory()) file = path.join(root, "index.html");
  res.writeHead(200, { "Content-Type": types[path.extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}`));
