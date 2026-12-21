// Turn test of E4.13: Keel alone builds from a spec stack the user brings,
// loaded into the copy of the Arch reader inside Keel; Keel builds no upload
// for it, and the file stays on the machine of the user: no route of Keel
// takes a stack, a verdict or a provenance. That the workers write the
// verdicts and the provenance to the log file is shown live.
import { strict as assert } from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";

const root = resolve(__dirname, "../../..");

// The routes app/api.ts holds: its texts under /keel/api/.
const routes = (): string[] =>
  [
    ...readFileSync(join(root, "app/api.ts"), "utf8").matchAll(
      /["'`](\/keel\/api\/[^"'`]*)["'`]/g,
    ),
  ].map((found) => found[1]);

test("E4.13: the copy of the Arch reader is inside Keel", () => {
  assert.ok(existsSync(join(root, "arch-reader/arch-read.mjs")));
});

test("E4.13: Keel builds no upload of a stack, and no route for a verdict or a provenance", () => {
  assert.ok(routes().length > 1, "app/api.ts holds no routes");
  for (const route of routes()) {
    assert.doesNotMatch(route, /upload|stack|verdict|provenance/i, route);
  }
});
