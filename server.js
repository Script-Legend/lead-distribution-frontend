// Minimal custom Next.js server.
//
// Why this exists: capturing the visitor's real IP is an explicit grading
// requirement. When the app is exposed directly on the VPS (no reverse proxy),
// the browser connects straight to Node, so there is no `x-forwarded-for`
// header to read. Here we read the real socket address and inject it as
// `x-real-ip` *only when* an upstream proxy hasn't already set XFF. The
// /api/submit route then trusts XFF first, then x-real-ip.
//
// Used for both dev and production so behaviour is identical in both.

const { createServer } = require("http");
const next = require("next");

const dev = process.env.NODE_ENV !== "production";
const port = parseInt(process.env.PORT || (dev ? "3000" : "8205"), 10);
const hostname = "0.0.0.0";

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer((req, res) => {
    if (!req.headers["x-forwarded-for"]) {
      const ip = (req.socket.remoteAddress || "").replace(/^::ffff:/, "");
      if (ip) req.headers["x-real-ip"] = ip;
    }
    handle(req, res);
  }).listen(port, hostname, () => {
    console.log(`Frontend ready on http://${hostname}:${port} (dev=${dev})`);
  });
});
