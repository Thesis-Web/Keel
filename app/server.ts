// The start of the web app of Keel: one Node process. It listens on KEEL_HOST
// and KEEL_PORT, or else on 127.0.0.1 and 8795, serves the page at /keel/, and
// hands every path under /keel/api/ to app/api.ts. It answers nowhere else.
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";
import { api } from "./api.js";

const host = process.env.KEEL_HOST || "127.0.0.1";
const port = process.env.KEEL_PORT ? Number(process.env.KEEL_PORT) : 8795;

// The page, app/page/index.html: from dist/app/ it is ../../app/page/.
const page = readFileSync(
  join(__dirname, "..", "..", "app", "page", "index.html"),
  "utf8",
);

const server = createServer((req, res) => {
  const path = (req.url ?? "").split("?")[0];
  if (path === "/keel/") {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(page);
  } else if (path.startsWith("/keel/api/")) {
    api(req, res, path);
  } else {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found\n");
  }
});

server.listen(port, host, () => {
  const at = server.address() as AddressInfo;
  console.log(`Keel listens on ${at.address} port ${at.port}`);
});
// PROOF, planted for E6.9 sentence 5: a commit of work with its own turn test, the switch off.
// PROOF, planted for E6.9 sentence 6: a commit of work with its own turn test, the switch on again.
