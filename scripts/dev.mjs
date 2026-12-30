/** Local server: the static files plus the image links in api/. Usage: node scripts/dev.mjs [port] */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url)), PORT = Number(process.argv[2]) || 5193;
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".json": "application/json" };
const API = ["word", "letter", "initials", "visits", "subscribe", "sponsor"];

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://localhost:${PORT}`), path = decodeURIComponent(url.pathname);
    const api = path.match(/^\/api\/(\w+)$/)?.[1];
    if (API.includes(api)) {
      const r = await (await import(`../api/${api}.js`))[req.method]?.(new Request(url, { method: req.method, headers: req.headers, ...(req.method === "POST" ? { body: req, duplex: "half" } : {}) })) ?? new Response(null, { status: 405 });
      res.writeHead(r.status, Object.fromEntries(r.headers));
      return res.end(await r.text());
    }
    let file = normalize(join(ROOT, path));
    if (!file.startsWith(ROOT) || path.split("/").some((p) => p.startsWith("."))) throw 0;
    if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    res.writeHead(200, { "Content-Type": TYPES[extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404, { "Content-Type": TYPES[".html"] });
    res.end(await readFile(join(ROOT, "404.html")).catch(() => "Not found"));
  }
}).listen(PORT, "127.0.0.1", () => console.log(`Typefling on http://localhost:${PORT}`));
