// The API the workers reach: every route under /keel/api/. app/server.ts hands
// each request under that path to api().
import { readFileSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { join } from "node:path";

// The full git commit Keel was built from: `npm run build` writes it to dist/commit.
const commit = readFileSync(join(__dirname, "..", "commit"), "utf8").trim();

const routes = new Map<
  string,
  (req: IncomingMessage, res: ServerResponse) => void
>([
  [
    "/keel/api/version",
    (_req, res) => {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ commit }));
    },
  ],
]);

export function api(
  req: IncomingMessage,
  res: ServerResponse,
  path: string,
): void {
  const route = routes.get(path);
  if (route) {
    route(req, res);
  } else {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found\n");
  }
}
