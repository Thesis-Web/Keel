// Turn test of E4.10: the interface of a worker to the Arch stack is the
// Arch reader in the repo Keel, with the creds of its own role and the
// password in a variable of its shell (--pass-env). Keel puts no route, no
// proxy and no cache between a worker and Arch: no route of app/api.ts
// reaches Arch, and the web app makes no call out of its own. That each role
// signs in to Arch with its own creds is shown live.
import { strict as assert } from "node:assert";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";

const root = resolve(__dirname, "../../..");

// The TypeScript files of a folder of the repo, with what each holds.
function code(folder: string): { path: string; text: string }[] {
  const found: { path: string; text: string }[] = [];
  const walk = (at: string): void => {
    for (const entry of readdirSync(join(root, at), { withFileTypes: true })) {
      const path = `${at}/${entry.name}`;
      if (entry.isDirectory()) walk(path);
      else if (entry.name.endsWith(".ts")) {
        found.push({ path, text: readFileSync(join(root, path), "utf8") });
      }
    }
  };
  walk(folder);
  return found;
}

// The routes app/api.ts holds: its texts under /keel/api/.
const routes = (): string[] =>
  [
    ...readFileSync(join(root, "app/api.ts"), "utf8").matchAll(
      /["'`](\/keel\/api\/[^"'`]*)["'`]/g,
    ),
  ].map((found) => found[1]);

test("E4.10: the Arch reader is in the repo Keel and takes the password from a variable", () => {
  const reader = join(root, "arch-reader/arch-read.mjs");
  assert.ok(existsSync(reader), "arch-reader/arch-read.mjs is not there");
  assert.ok(readFileSync(reader, "utf8").includes("--pass-env"));
});

test("E4.10: no route of Keel stands between a worker and Arch", () => {
  assert.ok(routes().length > 1, "app/api.ts holds no routes");
  for (const route of routes()) {
    assert.doesNotMatch(route, /arch|stack|proxy|cache/i, route);
  }
});

test("E4.10: the web app makes no call out of its own", () => {
  for (const { path, text } of code("app")) {
    assert.doesNotMatch(text, /\bfetch\(|\.request\(|["']node:https["']/, path);
  }
});
