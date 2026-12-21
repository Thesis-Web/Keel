// Turn test of E2.1: the repo Keel is laid out in seven folders at its top,
// app/, local/, mcp/, handlers/, arch-reader/, deploy/ and log/, and the code
// of Keel is in them and nowhere else; dist/ and node_modules/ are kept out of
// the git. What section 1 put at the top of the repo (tests/, ci/ and the
// files of ESLint and Prettier) is not the code of Keel and is left out.
import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { test } from "node:test";

const root = resolve(__dirname, "../../..");
const git = (...args: string[]): string =>
  execFileSync("git", args, { cwd: root, encoding: "utf8" });
const tracked = (path: string): string[] =>
  git("ls-files", "--", path)
    .split("\n")
    .filter((line) => line !== "");

const seven = [
  "app",
  "local",
  "mcp",
  "handlers",
  "arch-reader",
  "deploy",
  "log",
];

test("E2.1: the seven folders are at the top of the repo, in git", () => {
  for (const folder of seven) {
    assert.ok(tracked(`${folder}/`).length > 0, `${folder}/ is not in git`);
  }
});

test("E2.1: the code of Keel is in the seven folders and nowhere else", () => {
  const inSeven = new RegExp(`^(${seven.join("|")})/`);
  const sectionOne = /^(tests|ci)\//;
  const config =
    /^(eslint\.config|prettier\.config|\.prettierrc)\.(js|mjs|cjs|ts)$/;
  const outside = tracked(".").filter(
    (path) =>
      /\.(ts|mts|cts|tsx|js|mjs|cjs|jsx|html)$/.test(path) &&
      !inSeven.test(path) &&
      !sectionOne.test(path) &&
      !config.test(path),
  );
  assert.deepEqual(outside, []);
});

test("E2.1: dist/ and node_modules/ are kept out of the git", () => {
  assert.deepEqual(tracked("dist/"), []);
  assert.deepEqual(tracked("node_modules/"), []);
  for (const path of ["dist", "node_modules"]) {
    git("check-ignore", "-q", path);
  }
});
