// The web app of Keel: one Node process. It listens on KEEL_HOST and KEEL_PORT,
// or else on 127.0.0.1 and 8795, and answers under /keel/ and nowhere else.
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";

const host = process.env.KEEL_HOST || "127.0.0.1";
const port = process.env.KEEL_PORT ? Number(process.env.KEEL_PORT) : 8795;

// The full git commit Keel was built from: `npm run build` writes it to dist/commit.
const commit = readFileSync(join(__dirname, "..", "commit"), "utf8").trim();

const page = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Keel</title>
  </head>
  <body>
    <h1>Keel</h1>
  </body>
</html>
`;

const server = createServer((req, res) => {
  const path = (req.url ?? "").split("?")[0];
  if (path === "/keel/") {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(page);
  } else if (path === "/keel/api/version") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ commit }));
  } else {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found\n");
  }
});

server.listen(port, host, () => {
  const at = server.address() as AddressInfo;
  console.log(`Keel listens on ${at.address} port ${at.port}`);
});
