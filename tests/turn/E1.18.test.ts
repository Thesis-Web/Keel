// Turn test of E1.18: ci/catch.mjs, what git catches at every push, and the
// script ci that runs it after gate and before the tests. Each catch runs in a
// git repo made for this test. A push is given in GitHub's own form, the event
// file that GITHUB_EVENT_PATH names, with the commit before the push and the
// pushed commit. The planned tree is a stack.json made here, on a branch
// arch-stack of the repo's remote that the repo made itself.
import { strict as assert } from "node:assert";
import { execFileSync, spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { after, test } from "node:test";

const root = resolve(__dirname, "../../..");
const catcher = join(root, "ci", "catch.mjs");
const scratch = mkdtempSync(join(tmpdir(), "keel-E1.18-"));
after(() => rmSync(scratch, { recursive: true, force: true }));

// The settings of this run, less those of GitHub: each run here says itself
// whether it is in a push. node --test marks its children with
// NODE_TEST_CONTEXT, and a node --test that sees it runs nothing.
const env: NodeJS.ProcessEnv = { ...process.env };
for (const name of Object.keys(env)) {
  if (name.startsWith("GITHUB_")) delete env[name];
}
delete env.NODE_TEST_CONTEXT;

type Run = { code: number | null; out: string };

const passing =
  'import { test } from "node:test";\n\ntest("passes", () => {});\n';

let made = 0;

class Repo {
  dir: string;

  constructor() {
    made += 1;
    this.dir = join(scratch, `repo${made}`);
    mkdirSync(this.dir);
    this.git("init", "-q", "-b", "main", "--object-format=sha256");
    this.commit("the tree before the push", {
      "package.json": '{ "scripts": { "start": "node dist/app/server.js" } }\n',
      "app/server.ts": 'import { route } from "./router.js";\n\nroute();\n',
      "app/router.ts": "export function route(): void {}\n",
      "tests/turn/E9.1.test.ts": passing,
    });
  }

  git(...args: string[]): string {
    return execFileSync(
      "git",
      [
        "-c",
        "user.name=E1.18",
        "-c",
        "user.email=E1.18@localhost",
        "-c",
        "commit.gpgsign=false",
        ...args,
      ],
      { cwd: this.dir, encoding: "utf8" },
    ).trim();
  }

  commit(message: string, files: Record<string, string>): string {
    for (const [file, text] of Object.entries(files)) {
      mkdirSync(dirname(join(this.dir, file)), { recursive: true });
      writeFileSync(join(this.dir, file), text);
    }
    this.git("add", "-A");
    this.git("commit", "-q", "--allow-empty", "-m", message);
    return this.git("rev-parse", "HEAD");
  }

  // The branch arch-stack of the remote, with arch/stack.json holding text.
  stack(text: string): void {
    const put = (input: string, ...args: string[]): string =>
      execFileSync("git", args, { cwd: this.dir, encoding: "utf8", input })
        .toString()
        .trim();
    const blob = put(text, "hash-object", "-w", "--stdin");
    const arch = put(`100644 blob ${blob}\tstack.json\n`, "mktree");
    const top = put(`040000 tree ${arch}\tarch\n`, "mktree");
    const saved = this.git("commit-tree", top, "-m", "the stack");
    this.git("update-ref", "refs/remotes/origin/arch-stack", saved);
  }

  plan(paths: string[]): void {
    this.stack(JSON.stringify({ plan: paths.map((path) => ({ path })) }));
  }

  // A note under refs/notes/ci on the commit: a report whose results are the
  // lines between its last line `tests:` and its last line `ci passed` or
  // `ci failed`; before is what the tests printed ahead of them.
  note(commit: string, results: string[], before = ""): void {
    const report = ["> ci", before, "tests:", ...results, "ci passed"].join(
      "\n",
    );
    this.git("notes", "--ref=ci", "add", "-f", "-m", report, commit);
  }

  // Runs ci/catch.mjs here; with before, as at the push of HEAD after before.
  catch(before?: string): Run {
    const settings: NodeJS.ProcessEnv = { ...env };
    if (before !== undefined) {
      const event = join(this.dir, "..", `event${made}.json`);
      writeFileSync(
        event,
        JSON.stringify({
          ref: "refs/heads/main",
          before,
          after: this.git("rev-parse", "HEAD"),
        }),
      );
      settings.GITHUB_EVENT_NAME = "push";
      settings.GITHUB_EVENT_PATH = event;
    }
    const run = spawnSync("node", [catcher], {
      cwd: this.dir,
      encoding: "utf8",
      env: settings,
    });
    return { code: run.status, out: run.stdout + run.stderr };
  }
}

const caught = (run: Run, file: string, word: string): boolean =>
  run.out
    .split("\n")
    .some((line) => line.includes(file) && line.includes(word));

test("E1.18: ci runs ci/catch.mjs after gate and before the tests", () => {
  const ci: string =
    JSON.parse(readFileSync(join(root, "package.json"), "utf8")).scripts?.ci ??
    "";
  const gate = ci.indexOf("npm run gate");
  const catching = ci.indexOf("node ci/catch.mjs");
  const tests = ci.indexOf("ci/order.mjs");
  assert.ok(gate >= 0, ci);
  assert.ok(gate < catching, ci);
  assert.ok(catching < tests, ci);
});

// A copy of the repo with a git of its own, made once, where npm run ci runs.
const copy = join(scratch, "copy");

function copyGit(...args: string[]): string {
  return execFileSync(
    "git",
    [
      "-c",
      "user.name=E1.18",
      "-c",
      "user.email=E1.18@localhost",
      "-c",
      "commit.gpgsign=false",
      ...args,
    ],
    { cwd: copy, encoding: "utf8" },
  ).trim();
}

function copyCommit(
  message: string,
  files: Record<string, string | null>,
): string {
  for (const [file, content] of Object.entries(files)) {
    if (content === null) {
      rmSync(join(copy, file));
    } else {
      mkdirSync(dirname(join(copy, file)), { recursive: true });
      writeFileSync(join(copy, file), content);
    }
  }
  copyGit("add", "-A");
  copyGit("commit", "-q", "-m", message);
  return copyGit("rev-parse", "HEAD");
}

function ci(before?: string): Run & { last: string } {
  const settings: NodeJS.ProcessEnv = { ...env };
  if (before !== undefined) {
    const event = `${copy}.event.json`;
    writeFileSync(
      event,
      JSON.stringify({
        ref: "refs/heads/main",
        before,
        after: copyGit("rev-parse", "HEAD"),
      }),
    );
    settings.GITHUB_EVENT_NAME = "push";
    settings.GITHUB_EVENT_PATH = event;
  }
  const run = spawnSync("npm", ["run", "ci"], {
    cwd: copy,
    encoding: "utf8",
    env: settings,
  });
  const lines = run.stdout.trim().split("\n");
  return {
    code: run.status,
    out: run.stdout + run.stderr,
    last: lines[lines.length - 1],
  };
}

test("E1.18: where catch.mjs catches one that fails, ci ends with ci failed", () => {
  const files = execFileSync(
    "git",
    ["ls-files", "--cached", "--others", "--exclude-standard"],
    { cwd: root, encoding: "utf8" },
  )
    .split("\n")
    .filter((file) => file && existsSync(join(root, file)));
  for (const file of files) {
    mkdirSync(dirname(join(copy, file)), { recursive: true });
    copyFileSync(join(root, file), join(copy, file));
  }
  symlinkSync(join(root, "node_modules"), join(copy, "node_modules"));
  writeFileSync(join(copy, "tests", "turn", "E9.9.test.ts"), "export {};\n");
  copyGit("init", "-q", "-b", "main");
  copyCommit("the copy of the turn test of E1.18", {});

  const run = ci();
  const out = run.out;
  assert.notEqual(run.code, 0, out);
  assert.equal(run.last, "ci failed");
  const built = out.split("\n").indexOf("> build");
  const faked = out
    .split("\n")
    .findIndex(
      (line) =>
        line.includes("tests/turn/E9.9.test.ts") && line.includes("faked"),
    );
  assert.ok(built >= 0, out);
  assert.ok(built < faked, out);
});

test("E1.18: where the test runner reports a skipped or to-do test among the tests it ran, ci fails", () => {
  assert.ok(
    existsSync(join(copy, ".git")),
    "the copy is made by the test before",
  );
  const before = copyCommit("the faked test taken out", {
    "tests/turn/E9.9.test.ts": null,
  });
  copyCommit("tests that skip where they run\n\nSpec: E9.7\nSpec: E9.8", {
    "tests/turn/E9.7.test.ts":
      'import { test } from "node:test";\n\nconst skip = "skip";\n\ntest("runs", () => {});\ntest("skipped where it runs", { [skip]: true }, () => {});\n',
    "tests/turn/E9.8.test.ts":
      'import { test } from "node:test";\n\nconst todo = "todo";\n\ntest("to do where it runs", { [todo]: true }, () => {});\n',
  });
  copyCommit("work\n\nSpec: E9.7\nSpec: E9.8", { "probe.txt": "work\n" });
  const run = ci(before);
  assert.notEqual(run.code, 0, run.out);
  assert.equal(run.last, "ci failed");
  const lines = run.out.split("\n");
  const tested = lines.indexOf("> test:turn");
  assert.ok(tested >= 0, run.out);
  for (const id of ["E9.7", "E9.8"]) {
    const faked = lines.findIndex(
      (line) =>
        line.includes(`tests/turn/${id}.test.ts`) && line.includes("faked"),
    );
    assert.ok(tested < faked, `${id}\n${run.out}`);
  }
});

test("E1.18: a placeholder is a blank file that a pushed commit of work adds or changes", () => {
  const repo = new Repo();
  repo.commit("blank before the push", { "app/old.ts": "" });
  const before = repo.git("rev-parse", "HEAD");
  repo.commit("blank files of work", {
    "app/blank.ts": "",
    "local/blank.ts": "\n",
    "mcp/blank.ts": "  \n\t\n",
    "handlers/blank.md": "",
    "deploy/blank.conf": " \n",
    "app/router.ts": "\n",
    "docs/blank.md": "",
  });
  const run = repo.catch(before);
  assert.notEqual(run.code, 0, run.out);
  for (const file of [
    "app/blank.ts",
    "local/blank.ts",
    "mcp/blank.ts",
    "handlers/blank.md",
    "deploy/blank.conf",
    "app/router.ts",
  ]) {
    assert.ok(caught(run, file, "placeholder"), `${file}\n${run.out}`);
  }
  assert.equal(caught(run, "app/old.ts", "placeholder"), false, run.out);
  assert.equal(caught(run, "docs/blank.md", "placeholder"), false, run.out);
});

test("E1.18: a blank file that no pushed commit touches is not caught", () => {
  const repo = new Repo();
  repo.commit("the touch file tree", {
    "app/later.ts": "",
    "deploy/later.sh": "",
  });
  const before = repo.git("rev-parse", "HEAD");
  repo.commit("work elsewhere", {
    "app/router.ts": "export const route = (): void => {};\n",
  });
  const run = repo.catch(before);
  assert.equal(run.code, 0, run.out);
  assert.doesNotMatch(run.out, /placeholder/);
  const outside = repo.catch();
  assert.equal(outside.code, 0, outside.out);
  assert.doesNotMatch(outside.out, /placeholder/);
});

test("E1.18: a stub is a file of work under app/, local/ or mcp/ with a mark of work not done", () => {
  const repo = new Repo();
  repo.commit("a mark before the push", {
    "app/old.ts": "// TODO later\nexport {};\n",
  });
  const before = repo.git("rev-parse", "HEAD");
  repo.commit("stubs", {
    "app/todo.ts": "// TODO: the rest\nexport {};\n",
    "local/fixme.ts": "export const a = 1; // FIXME\n",
    "mcp/tbd.ts": "export const b = 'TBD';\n",
    "app/not.ts":
      'export function c(): never {\n  throw new Error("Not implemented");\n}\n',
    "deploy/todo.sh": "# TODO\necho\n",
  });
  const run = repo.catch(before);
  assert.notEqual(run.code, 0, run.out);
  for (const file of [
    "app/todo.ts",
    "local/fixme.ts",
    "mcp/tbd.ts",
    "app/not.ts",
  ]) {
    assert.ok(caught(run, file, "stub"), `${file}\n${run.out}`);
  }
  assert.equal(caught(run, "deploy/todo.sh", "stub"), false, run.out);
  assert.equal(caught(run, "app/old.ts", "stub"), false, run.out);
});

test("E1.18: faked is a file under tests/ that runs no test, or a test skipped or marked to do", () => {
  const repo = new Repo();
  const before = repo.git("rev-parse", "HEAD");
  repo.commit("tests that prove nothing", {
    "tests/turn/E9.2.test.ts": "export {};\n",
    "tests/turn/E9.3.test.ts":
      'import { test } from "node:test";\n\ntest.skip("skipped", () => {});\n',
    "tests/turn/E9.4.test.ts":
      'import { test } from "node:test";\n\ntest("to do", { todo: true }, () => {});\n',
    "tests/turn/E9.5.test.ts":
      'import { test } from "node:test";\n\ntest("skips", (t) => {\n  t.skip();\n});\n',
    "tests/turn/E9.6.test.ts":
      'import { test } from "node:test";\n\ntest.todo("later");\n',
    "tests/turn/E9.7.test.ts":
      'import { test } from "node:test";\n\ntest("skip", { skip: "no reason" }, () => {});\n',
  });
  for (const run of [repo.catch(before), repo.catch()]) {
    assert.notEqual(run.code, 0, run.out);
    for (const id of ["E9.2", "E9.3", "E9.4", "E9.5", "E9.6", "E9.7"]) {
      assert.ok(
        caught(run, `tests/turn/${id}.test.ts`, "faked"),
        `${id}\n${run.out}`,
      );
    }
    assert.equal(
      caught(run, "tests/turn/E9.1.test.ts", "faked"),
      false,
      run.out,
    );
  }
});

test("E1.18: invented is a file a commit of work adds that the planned tree does not name", () => {
  const repo = new Repo();
  repo.plan(["package.json", "app/server.ts", "app/router.ts", "app/named.ts"]);
  const before = repo.git("rev-parse", "HEAD");
  repo.commit("work", {
    "app/named.ts": "export const named = 1;\n",
    "app/extra.ts": "export const extra = 1;\n",
    "tests/turn/E9.8.test.ts": passing,
    "log/note.md": "a note\n",
  });
  const run = repo.catch(before);
  assert.notEqual(run.code, 0, run.out);
  assert.ok(caught(run, "app/extra.ts", "invented"), run.out);
  assert.equal(caught(run, "app/named.ts", "invented"), false, run.out);
  assert.equal(
    caught(run, "tests/turn/E9.8.test.ts", "invented"),
    false,
    run.out,
  );
  assert.equal(caught(run, "log/note.md", "invented"), false, run.out);
  assert.doesNotMatch(run.out, /planned tree: not here/);
});

test("E1.18: with no planned tree, catch.mjs prints planned tree: not here and makes the other checks", () => {
  const none = new Repo();
  const before = none.git("rev-parse", "HEAD");
  none.commit("work", { "app/extra.ts": "export const extra = 1; // TODO\n" });
  const run = none.catch(before);
  assert.match(run.out, /^planned tree: not here$/m);
  assert.equal(caught(run, "app/extra.ts", "invented"), false, run.out);
  assert.ok(caught(run, "app/extra.ts", "stub"), run.out);
  assert.notEqual(run.code, 0, run.out);

  const noPlan = new Repo();
  noPlan.stack(JSON.stringify({ name: "a stack with no plan" }));
  const start = noPlan.git("rev-parse", "HEAD");
  noPlan.commit("work", { "app/extra.ts": "export const extra = 1;\n" });
  const second = noPlan.catch(start);
  assert.match(second.out, /^planned tree: not here$/m);
  assert.equal(caught(second, "app/extra.ts", "invented"), false, second.out);
});

test("E1.18: an orphan is a TypeScript file of app/, local/ or mcp/ that no started file reaches, printed in every report", () => {
  const repo = new Repo();
  const before = repo.git("rev-parse", "HEAD");
  repo.commit("files", {
    "app/lonely.ts": "export const lonely = 1;\n",
    "local/alone.ts": "export const alone = 1;\n",
    "app/deep.ts": "export const deep = 1;\n",
    "app/router.ts":
      'import { deep } from "./deep.js";\n\nexport function route(): number {\n  return deep;\n}\n',
    "app/blank.ts": "",
  });
  for (const run of [repo.catch(before), repo.catch()]) {
    assert.ok(caught(run, "app/lonely.ts", "orphan"), run.out);
    assert.ok(caught(run, "local/alone.ts", "orphan"), run.out);
    for (const file of [
      "app/server.ts",
      "app/router.ts",
      "app/deep.ts",
      "app/blank.ts",
    ]) {
      assert.equal(caught(run, file, "orphan"), false, `${file}\n${run.out}`);
    }
  }
  const outside = repo.catch();
  assert.equal(outside.code, 0, outside.out);
});

test("E1.18: orphans fail from the push at which the notes show the section test of each of sections 2 to 8 green", () => {
  const repo = new Repo();
  const first = repo.commit("an orphan", {
    "app/lonely.ts": "export const lonely = 1;\n",
  });
  const some = ["2", "3", "4", "5", "6", "7"].map((n) => `section ${n}: green`);
  repo.note(first, some, "section 8: green");
  const short = repo.catch();
  assert.ok(caught(short, "app/lonely.ts", "orphan"), short.out);
  assert.equal(short.code, 0, short.out);

  const second = repo.commit("a later push", {});
  repo.note(second, ["section 8: green", "section 3: red"]);
  const all = repo.catch();
  assert.ok(caught(all, "app/lonely.ts", "orphan"), all.out);
  assert.notEqual(all.code, 0, all.out);

  const third = repo.commit("a push after", {});
  repo.note(third, ["section 2: red"]);
  const after = repo.catch();
  assert.ok(caught(after, "app/lonely.ts", "orphan"), after.out);
  assert.notEqual(after.code, 0, after.out);
});

test("E1.18: inside a push, an orphan that holds code fails, and one of comments alone is printed and does not fail", () => {
  const repo = new Repo();
  const before = repo.git("rev-parse", "HEAD");
  repo.commit("a file of comments alone", {
    "mcp/adapter.ts": "// The adapter, which a later line fills.\n",
  });
  const comments = repo.catch(before);
  assert.ok(caught(comments, "mcp/adapter.ts", "orphan"), comments.out);
  assert.equal(comments.code, 0, comments.out);

  const next = repo.git("rev-parse", "HEAD");
  repo.commit("code that no started file reaches", {
    "app/lonely.ts": "export const lonely = 1;\n",
  });
  const code = repo.catch(next);
  assert.ok(caught(code, "app/lonely.ts", "orphan"), code.out);
  assert.notEqual(code.code, 0, code.out);

  const outside = repo.catch();
  assert.ok(caught(outside, "app/lonely.ts", "orphan"), outside.out);
  assert.equal(outside.code, 0, outside.out);
});

test("E1.18: a push with nothing to catch passes", () => {
  const repo = new Repo();
  repo.plan(["package.json", "app/server.ts", "app/router.ts", "app/more.ts"]);
  const before = repo.git("rev-parse", "HEAD");
  repo.commit("tests first", { "tests/turn/E9.9.test.ts": passing });
  repo.commit("work", {
    "app/more.ts": "export const more = 1;\n",
    "app/server.ts":
      'import { route } from "./router.js";\nimport { more } from "./more.js";\n\nroute();\nconsole.log(more);\n',
  });
  const run = repo.catch(before);
  assert.equal(run.code, 0, run.out);
  assert.equal(run.out.trim(), "");
});
