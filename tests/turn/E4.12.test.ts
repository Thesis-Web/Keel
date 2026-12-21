// Turn test of E4.12: the git of a build. With the git seam at plugged, the
// tree is held by the git system Arch has, as pointers; Keel remakes none of
// it: no door of Keel takes a tree and none opens a file, Keel stores no tree
// and never keeps a copy of the git of a user, and it never calls a git, a
// git host or the machine of the user: the web app runs no command and makes
// no call out. What Keel holds of the git is its doors, push and pin, and the
// remote and the branch of its settings.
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

test("E4.12: no door of Keel takes a tree or opens a file of the git", () => {
  for (const route of routes()) {
    assert.doesNotMatch(route, /tree|file|open|clone|upload/i, route);
  }
  for (const { path, text } of code("app")) {
    assert.doesNotMatch(text, /trees?\.json/, path);
  }
});

test("E4.12: the web app never calls a git, a git host or the machine of the user", () => {
  for (const { path, text } of code("app")) {
    assert.doesNotMatch(text, /["'](node:)?child_process["']/, path);
    assert.doesNotMatch(text, /\bfetch\(|["']node:https["']/, path);
  }
});

test("E4.12: Keel holds its doors of the git, and the remote and the branch of its settings", () => {
  for (const door of [
    "/keel/api/git/push",
    "/keel/api/git/pin",
    "/keel/api/settings/git",
  ]) {
    assert.ok(routes().includes(door), `app/api.ts holds no ${door}`);
  }
});
