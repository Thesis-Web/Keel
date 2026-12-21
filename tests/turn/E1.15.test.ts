// Turn test of E1.15: the section test of section 6 is the file
// tests/section/6.test.ts, put in git before any code of section 6 is made;
// it imports no module of app/, local/ or mcp/, so that it compiles before
// that code is there; the turn tests of section 6 are not made with it; and no
// builder of a line of section 6 changes it. The code of a line is the commit
// that names it in a line `Spec: <ID>`, from the commit that brought
// ci/lock.mjs into git on, since the order of E1.10 holds from there. This
// test does not run the section test: that is green only once section 6 is
// built.
import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { join, relative, resolve } from "node:path";
import { test } from "node:test";
import * as ts from "typescript";

const section = "6";
const root = resolve(__dirname, "../../..");
const file = `tests/section/${section}.test.ts`;

const git = (...args: string[]): string =>
  execFileSync("git", args, { cwd: root, encoding: "utf8" });
const lines = (text: string): string[] =>
  text.split("\n").filter((line) => line !== "");

// The commits along HEAD, newest first, with the spec lines each names.
function commits(): { commit: string; ids: string[] }[] {
  return git("log", "--format=%H%x00%B%x01", "HEAD")
    .split("\x01")
    .map((entry) => entry.replace(/^\n/, ""))
    .filter((entry) => entry !== "")
    .map((entry) => {
      const [commit, body] = entry.split("\x00");
      const ids = [...body.matchAll(/^Spec: (\S+)[ \t]*$/gm)].map(
        (found) => found[1],
      );
      return { commit, ids };
    });
}

const ofSection = (id: string): boolean =>
  new RegExp(`^E${section}\\.\\d+$`).test(id);

// The commit that brought a file into git.
function came(path: string): string {
  const adds = lines(
    git("log", "--diff-filter=A", "--format=%H", "HEAD", "--", path),
  );
  const oldest = adds.pop();
  assert.ok(oldest, `${path} came into git in no commit`);
  return oldest;
}

const isAncestor = (older: string, newer: string): boolean => {
  try {
    git("merge-base", "--is-ancestor", older, newer);
    return true;
  } catch {
    return false;
  }
};

test(`E1.15: the section test of section ${section} is ${file}, in git`, () => {
  assert.deepEqual(lines(git("ls-files", "--", file)), [file]);
});

test(`E1.15: it came into git before any code of section ${section}, with no code and no turn test of that section`, () => {
  const commit = came(file);
  const lock = came("ci/lock.mjs");
  const changed = lines(
    git(
      "diff-tree",
      "--no-commit-id",
      "-r",
      "--root",
      "--no-renames",
      "--name-only",
      commit,
    ),
  );
  for (const path of changed) {
    assert.ok(path.startsWith("tests/"), `${commit} also changes ${path}`);
    assert.ok(
      !new RegExp(`^tests/turn/E${section}\\.\\d+\\.test\\.ts$`).test(path),
      `${commit} also makes the turn test ${path}`,
    );
  }
  for (const { commit: work, ids } of commits()) {
    const named = ids.filter(ofSection);
    if (named.length === 0 || !isAncestor(lock, work)) continue;
    assert.ok(
      work !== commit && isAncestor(commit, work),
      `${work} names ${named.join(", ")} and is not newer than ${commit}, which brought ${file}`,
    );
  }
});

test(`E1.15: it imports no module of app/, local/ or mcp/, and compiles without them`, () => {
  const read = ts.readConfigFile(join(root, "tsconfig.json"), ts.sys.readFile);
  assert.equal(read.error, undefined);
  const config = ts.parseJsonConfigFileContent(read.config, ts.sys, root);
  const program = ts.createProgram([join(root, file)], {
    ...config.options,
    noEmit: true,
  });
  const reached = program
    .getSourceFiles()
    .map((source) => relative(root, source.fileName))
    .filter((path) => /^(app|local|mcp)\//.test(path));
  assert.deepEqual(reached, []);
  const errors = ts
    .getPreEmitDiagnostics(program)
    .map((diagnostic) =>
      ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"),
    );
  assert.deepEqual(errors, []);
});

test(`E1.15: no builder of a line of section ${section} changes it`, () => {
  const touched = lines(git("log", "--format=%H", "HEAD", "--", file));
  const named = new Map(commits().map(({ commit, ids }) => [commit, ids]));
  for (const commit of touched) {
    const ids = (named.get(commit) ?? []).filter(ofSection);
    assert.deepEqual(ids, [], `${commit} changes ${file}`);
  }
});
