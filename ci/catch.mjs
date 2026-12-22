// What git catches at every push (E1.18). `npm run ci` runs `node ci/catch.mjs`
// after gate and before the tests, and `node ci/catch.mjs ran <report> <test>`
// after each test it runs, on the report the test runner printed. For each
// thing caught it prints the file and one of the words orphan, stub, faked,
// invented or placeholder; where one that fails is caught, it exits 1.
//
// The push is GitHub's own: the event file that GITHUB_EVENT_PATH names, with
// the commit before the push and the pushed commit, read where HEAD is the
// pushed commit. A pushed commit that changes a file outside tests/ and log/
// is a commit of work.
//
// placeholder  a file under app/, local/, mcp/, handlers/ or deploy/ that a
//              pushed commit of work adds or changes and leaves empty or with
//              white space only.
// stub         a file under app/, local/ or mcp/ that a pushed commit of work
//              adds or changes, holding TODO, FIXME, TBD or the words not
//              implemented.
// faked        a file under tests/ that runs no test, or marks a test skipped
//              or to do; and, after a test is run, a test the runner reports
//              skipped or to do.
// invented     a file outside tests/ and log/ that a pushed commit of work adds
//              and the planned tree does not name: the paths of the list plan
//              in arch/stack.json of the remote's branch arch-stack. Where
//              that is not there: `planned tree: not here`.
// orphan       a TypeScript file under app/, local/ or mcp/, not blank, that
//              no file started by a script of package.json reaches through its
//              imports. Printed in every report. Inside a push it fails where
//              it holds code, a statement and not comments alone; and from the
//              push at which the notes under refs/notes/ci show the section
//              test of each of sections 2 to 8 green, it fails in any case.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import ts from "typescript";

const found = [];

function report(file, word) {
  if (!found.some((one) => one.file === file && one.word === word)) {
    found.push({ file, word });
  }
}

function end(failing) {
  for (const { file, word } of found) console.log(`${file}: ${word}`);
  process.exitCode = found.some(({ word }) => failing.includes(word)) ? 1 : 0;
}

// After a test is run: the runner's report, read for a test skipped or to do.
if (process.argv[2] === "ran") {
  const [, , , printed, test] = process.argv;
  const text = readFileSync(printed, "utf8");
  if (
    /^# (skipped|todo) [1-9]/m.test(text) ||
    /^\s*ok \d+ .*# (SKIP|TODO)\b/m.test(text)
  ) {
    report(test, "faked");
  }
  end(["faked"]);
  process.exit();
}

const git = (...args) =>
  execFileSync("git", args, {
    encoding: "utf8",
    maxBuffer: 1 << 30,
    stdio: ["ignore", "pipe", "ignore"],
  });

const lines = (text) => text.split("\n").filter((line) => line !== "");

const inside = (file, ...folders) =>
  folders.some((folder) => file.startsWith(`${folder}/`));

const blank = (text) => text.trim() === "";

// The commits of the push, oldest first; none outside a push.
function pushed() {
  const file = process.env.GITHUB_EVENT_PATH;
  if (process.env.GITHUB_EVENT_NAME !== "push" || !file) return [];
  const { before, after } = JSON.parse(readFileSync(file, "utf8"));
  if (after !== git("rev-parse", "HEAD").trim()) return [];
  const range = /^0+$/.test(before) ? after : `${before}..${after}`;
  try {
    return lines(git("rev-list", "--reverse", range));
  } catch {
    console.log(`the commits of the push are not here: ${range}`);
    process.exit(1);
  }
}

// The paths that plan names, or null where the planned tree is not here.
function plan() {
  let stack;
  try {
    stack = JSON.parse(
      git("show", "refs/remotes/origin/arch-stack:arch/stack.json"),
    );
  } catch {
    return null;
  }
  if (!Array.isArray(stack?.plan)) return null;
  return new Set(
    stack.plan
      .map((entry) => entry?.path)
      .filter((path) => typeof path === "string"),
  );
}

const commits = pushed();
if (commits.length > 0) {
  const planned = plan();
  if (planned === null) console.log("planned tree: not here");
  for (const commit of commits) {
    const changed = lines(
      git(
        "diff-tree",
        "--no-commit-id",
        "-r",
        "--root",
        "--no-renames",
        "--diff-merges=first-parent",
        "--name-status",
        commit,
      ),
    ).map((line) => line.split("\t"));
    if (changed.every(([, file]) => inside(file, "tests", "log"))) continue;
    for (const [status, file] of changed) {
      if (status === "D") continue;
      const text = git("show", `${commit}:${file}`);
      if (
        inside(file, "app", "local", "mcp", "handlers", "deploy") &&
        blank(text)
      ) {
        report(file, "placeholder");
      }
      if (
        inside(file, "app", "local", "mcp") &&
        (/\b(TODO|FIXME|TBD)\b/.test(text) || /not implemented/i.test(text))
      ) {
        report(file, "stub");
      }
      if (
        status === "A" &&
        planned !== null &&
        !inside(file, "tests", "log") &&
        !planned.has(file)
      ) {
        report(file, "invented");
      }
    }
  }
}

// Faked: a file under tests/ that calls no test, or marks one skipped or to do.
const runners = ["test", "it", "describe", "suite"];
const marks = ["skip", "todo"];

function proves(file) {
  const source = ts.createSourceFile(
    file,
    readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
  let runs = false;
  let marked = false;
  const visit = (node) => {
    if (ts.isCallExpression(node)) {
      const callee = node.expression;
      if (ts.isIdentifier(callee) && runners.includes(callee.text)) runs = true;
      if (
        ts.isPropertyAccessExpression(callee) &&
        marks.includes(callee.name.text)
      ) {
        marked = true;
      }
      for (const option of node.arguments.filter(
        ts.isObjectLiteralExpression,
      )) {
        for (const property of option.properties) {
          if (
            ts.isPropertyAssignment(property) &&
            ts.isIdentifier(property.name) &&
            marks.includes(property.name.text) &&
            property.initializer.kind !== ts.SyntaxKind.FalseKeyword
          ) {
            marked = true;
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return runs && !marked;
}

for (const file of lines(git("ls-files", "--", "tests"))) {
  if (!proves(file)) report(file, "faked");
}

// Orphans: what the scripts of package.json start, and all that it imports.
const tracked = new Set(lines(git("ls-files")));

// The file of the repo a path names: the source of a file under dist/, and
// the .ts of an import written .js, as TypeScript compiles them.
function source(path) {
  const plain = path.startsWith("dist/") ? path.slice("dist/".length) : path;
  const names = [path, plain];
  for (const [js, typed] of [
    [".js", ".ts"],
    [".js", ".tsx"],
    [".mjs", ".mts"],
    [".cjs", ".cts"],
  ]) {
    if (plain.endsWith(js)) names.push(plain.slice(0, -js.length) + typed);
  }
  names.push(`${plain}.ts`, `${plain}.tsx`, `${plain}/index.ts`);
  return names.find((name) => tracked.has(name)) ?? null;
}

const scripts = JSON.parse(readFileSync("package.json", "utf8")).scripts ?? {};
const reached = new Set();
const next = [];
for (const script of Object.values(scripts)) {
  for (const started of String(script).matchAll(
    /(?:^|[\s;&|(])node(?:\s+-\S+)*\s+([^\s;&|()$"'\\]+)/g,
  )) {
    const file = source(normalize(started[1]));
    if (file !== null) next.push(file);
  }
}
while (next.length > 0) {
  const file = next.pop();
  if (reached.has(file)) continue;
  reached.add(file);
  const { importedFiles } = ts.preProcessFile(
    readFileSync(file, "utf8"),
    true,
    true,
  );
  for (const { fileName } of importedFiles) {
    if (!fileName.startsWith(".")) continue;
    const imported = source(normalize(join(dirname(file), fileName)));
    if (imported !== null) next.push(imported);
  }
}
for (const file of tracked) {
  if (
    inside(file, "app", "local", "mcp") &&
    /\.(ts|tsx|mts|cts)$/.test(file) &&
    !reached.has(file) &&
    !blank(readFileSync(file, "utf8"))
  ) {
    report(file, "orphan");
  }
}

// Whether the notes show the section test of each of sections 2 to 8 green:
// in a note, the lines `section <N>: green` between its last line `tests:`
// and its last line `ci passed` or `ci failed`.
function everySectionGreen() {
  const green = new Set();
  let notes;
  try {
    notes = lines(git("notes", "--ref=ci", "list"));
  } catch {
    return false;
  }
  const along = new Set(lines(git("rev-list", "HEAD")));
  for (const line of notes) {
    const [note, commit] = line.split(" ");
    if (!along.has(commit)) continue;
    const text = git("cat-file", "-p", note).split("\n");
    const last = text.findLastIndex((one) => /^ci (passed|failed)$/.test(one));
    const first = text.lastIndexOf("tests:", last);
    if (last < 0 || first < 0) continue;
    for (const one of text.slice(first + 1, last)) {
      const result = /^section (\d+): green$/.exec(one);
      if (result) green.add(result[1]);
    }
  }
  return ["2", "3", "4", "5", "6", "7", "8"].every((n) => green.has(n));
}

// Whether a file holds code: a statement, and not comments alone.
const holdsCode = (file) =>
  ts.createSourceFile(
    file,
    readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true,
  ).statements.length > 0;

const failing = ["placeholder", "stub", "faked", "invented"];
const orphans = found
  .filter(({ word }) => word === "orphan")
  .map(({ file }) => file);
if (
  orphans.length > 0 &&
  ((commits.length > 0 && orphans.some(holdsCode)) || everySectionGreen())
) {
  failing.push("orphan");
}
end(failing);
