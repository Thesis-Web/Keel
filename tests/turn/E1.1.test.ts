// Turn test of E1.1: the git repo Keel, with one branch of the work, main, the
// files of Keel kept in it, and no remote but the owner's Thesis-Web/Keel.
import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { basename, resolve } from "node:path";
import { test } from "node:test";

const root = realpathSync(resolve(__dirname, "../../.."));
const git = (...args: string[]): string =>
  execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
const lines = (text: string): string[] => text.split("\n").filter(Boolean);

test("E1.1: Keel is a git repo, and the repo is named Keel", () => {
  assert.equal(git("rev-parse", "--show-toplevel"), root);
  assert.equal(basename(root), "Keel");
});

test("E1.1: main is the one branch of the work", () => {
  assert.deepEqual(
    lines(git("for-each-ref", "--format=%(refname:short)", "refs/heads")),
    ["main"],
  );
});

test("E1.1: the files of Keel are kept in it", () => {
  const untracked = lines(
    git("status", "--porcelain", "--untracked-files=all"),
  ).filter((line) => line.startsWith("??"));
  assert.deepEqual(untracked, []);
});

test("E1.1: no remote but Thesis-Web/Keel", () => {
  const remotes = lines(git("remote"));
  assert.ok(remotes.length > 0, "the repo has no remote");
  for (const name of remotes) {
    const urls = [
      ...lines(git("remote", "get-url", "--all", name)),
      ...lines(git("remote", "get-url", "--push", "--all", name)),
    ];
    for (const url of urls) {
      assert.match(url, /[/:]Thesis-Web\/Keel(\.git)?$/, `${name} ${url}`);
    }
  }
});
