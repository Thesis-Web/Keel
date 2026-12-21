// Turn test of E2.10: a copy of the arch-reader app in arch-reader/, the file
// arch-read.mjs, with the git tree section of Arch in it (the commands
// code-sync, code, code-pins, code-pin, code-unpin, code-file and
// code-write), and the folder left out of ESLint and Prettier so that the copy
// stays as it is. Left to live judging, since the runner of git holds neither
// file: that the copy is the file Arch gives, unchanged, and that the same file
// is committed to the repo arch-reader-app.
import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { ESLint } from "eslint";

const root = resolve(__dirname, "../../..");
const path = "arch-reader/arch-read.mjs";

test("E2.10: arch-reader/arch-read.mjs is in git and not blank", () => {
  const listed = execFileSync("git", ["ls-files", "--", path], {
    cwd: root,
    encoding: "utf8",
  });
  assert.equal(listed.trim(), path);
  assert.notEqual(readFileSync(join(root, path), "utf8").trim(), "");
});

test("E2.10: it holds the git tree section, its seven commands", () => {
  const reader = readFileSync(join(root, path), "utf8");
  for (const command of [
    "code-sync",
    "code-pins",
    "code-pin",
    "code-unpin",
    "code-file",
    "code-write",
  ]) {
    assert.ok(reader.includes(command), `no ${command}`);
  }
  assert.match(reader, /["'`]code["'`]/, "no command code");
});

test("E2.10: the folder is left out of ESLint and Prettier", async () => {
  const eslint = new ESLint({ cwd: root });
  assert.equal(await eslint.isPathIgnored(join(root, path)), true);
  const info = JSON.parse(
    execFileSync(
      join(root, "node_modules/.bin/prettier"),
      ["--file-info", path],
      { cwd: root, encoding: "utf8" },
    ),
  ) as { ignored: boolean };
  assert.equal(info.ignored, true);
});
