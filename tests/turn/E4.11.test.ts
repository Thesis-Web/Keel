// Turn test of E4.11: the interface of a worker to the git of the user is
// the git command of that machine, in the repo the creds file names. The
// push and the pin are doors of Keel, not made by a worker with that
// command: app/api.ts holds the routes git/push and git/pin. Keel holds no
// cred of a git host and changes no setting of git: the web app runs no
// command, and the part on the machine runs no `git config` and no
// `git remote`.
import { strict as assert } from "node:assert";
import { readFileSync, readdirSync } from "node:fs";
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

test("E4.11: the push and the pin are doors of Keel", () => {
  for (const door of ["/keel/api/git/push", "/keel/api/git/pin"]) {
    assert.ok(routes().includes(door), `app/api.ts holds no ${door}`);
  }
});

test("E4.11: the web app runs no command, and the part changes no setting of git", () => {
  for (const { path, text } of code("app")) {
    assert.doesNotMatch(text, /["'](node:)?child_process["']/, path);
  }
  for (const { path, text } of code("local")) {
    assert.doesNotMatch(
      text,
      /["']config["']|["']remote["']\s*,\s*["'](add|set-url)["']/,
      path,
    );
  }
});
