const http = require("http");
const fs = require("fs");
const path = require("path");

const port = process.env.PORT || 4173;
const root = path.resolve(__dirname);

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".wav": "audio/wav",
  ".txt": "text/plain; charset=utf-8"
};

const longCacheExtensions = new Set([
  ".svg", ".png", ".jpg", ".jpeg", ".webp", ".ico",
  ".woff", ".woff2", ".mp3", ".ogg", ".wav"
]);

function send(response, status, headers, body, method) {
  response.writeHead(status, headers);
  if (method === "HEAD" || body === undefined) {
    response.end();
  } else {
    response.end(body);
  }
}

const server = http.createServer((request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    send(response, 405, {
      "Content-Type": "text/plain; charset=utf-8",
      "Allow": "GET, HEAD"
    }, "Method not allowed", request.method);
    return;
  }

  let pathname;
  try {
    const requestUrl = new URL(request.url, `http://${request.headers.host || "localhost"}`);
    pathname = decodeURIComponent(requestUrl.pathname);
  } catch {
    send(response, 400, { "Content-Type": "text/plain; charset=utf-8" }, "Bad request", request.method);
    return;
  }

  if (pathname === "/" || pathname === "") {
    pathname = "/index.html";
  }

  const filePath = path.resolve(root, "." + pathname);

  if (filePath !== root && !filePath.startsWith(root + path.sep)) {
    send(response, 403, { "Content-Type": "text/plain; charset=utf-8" }, "Forbidden", request.method);
    return;
  }

  fs.stat(filePath, (statError, stats) => {
    if (statError || !stats.isFile()) {
      send(response, 404, { "Content-Type": "text/plain; charset=utf-8" }, "Not found", request.method);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = types[ext] || "application/octet-stream";
    const cacheControl = longCacheExtensions.has(ext)
      ? "public, max-age=86400"
      : "no-cache";
    const headers = {
      "Content-Type": contentType,
      "Content-Length": stats.size,
      "Cache-Control": cacheControl,
      "Last-Modified": stats.mtime.toUTCString()
    };

    if (request.headers["if-modified-since"]) {
      const since = Date.parse(request.headers["if-modified-since"]);
      if (!Number.isNaN(since) && stats.mtime.getTime() <= since + 999) {
        send(response, 304, headers, undefined, request.method);
        return;
      }
    }

    if (request.method === "HEAD") {
      send(response, 200, headers, undefined, request.method);
      return;
    }

    response.writeHead(200, headers);
    fs.createReadStream(filePath).pipe(response);
  });
});

server.listen(port, () => {
  console.log(`Moonbeam Chess Garden is ready at http://localhost:${port}`);
});
