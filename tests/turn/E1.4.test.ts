// Turn test of E1.4: the scripts of package.json. Each one is run in a copy of
// the repo made for this test, with a git of its own, so that the probe files
// written here never touch the repo itself.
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
import { after, before, test } from "node:test";

const root = resolve(__dirname, "../../..");
const copy = mkdtempSync(join(tmpdir(), "keel-E1.4-"));
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const scripts: Record<string, string> = pkg.scripts ?? {};

type Run = { code: number | null; out: string; last: string };

// The scripts run as they would outside this test: node --test marks its
// children with NODE_TEST_CONTEXT, and a node --test that sees it runs nothing.
const env = { ...process.env };
delete env.NODE_TEST_CONTEXT;

function npm(...args: string[]): Run {
  const run = spawnSync("npm", ["run", ...args], {
    cwd: copy,
    encoding: "utf8",
    env,
  });
  const lines = run.stdout.trim().split("\n");
  return {
    code: run.status,
    out: run.stdout + run.stderr,
    last: lines[lines.length - 1],
  };
}

// Where npm printed the header of a script it ran, or -1 if it did not run it.
const ran = (run: Run, script: string): number =>
  run.out.split("\n").indexOf(`> ${script}`);

function put(file: string, text: string): void {
  mkdirSync(dirname(join(copy, file)), { recursive: true });
  writeFileSync(join(copy, file), text);
}

const drop = (file: string): void => rmSync(join(copy, file), { force: true });

const lintError = "let unused = 1;\nexport {};\n";
const typeError = 'export const n: number = "one";\n';
const passing =
  'import { test } from "node:test";\n\ntest("passes", () => {});\n';
const failing =
  'import { strict as assert } from "node:assert";\nimport { test } from "node:test";\n\ntest("fails", () => {\n  assert.equal(1, 2);\n});\n';

before(() => {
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
  const git = (...args: string[]): void => {
    execFileSync(
      "git",
      [
        "-c",
        "user.name=E1.4",
        "-c",
        "user.email=E1.4@localhost",
        "-c",
        "commit.gpgsign=false",
        ...args,
      ],
      { cwd: copy },
    );
  };
  git("init", "-q");
  git("add", "-A");
  git("commit", "-q", "-m", "the copy of the turn test of E1.4");
});

after(() => rmSync(copy, { recursive: true, force: true }));

test("E1.4: package.json has the scripts", () => {
  for (const name of [
    "build",
    "typecheck",
    "format:check",
    "lint",
    "gate",
    "test:turn",
    "test:section",
    "ci",
    "start",
  ]) {
    assert.equal(typeof scripts[name], "string", name);
  }
});

test("E1.4: build compiles the TypeScript into dist/", () => {
  rmSync(join(copy, "dist"), { recursive: true, force: true });
  assert.equal(npm("build").code, 0);
  assert.ok(existsSync(join(copy, "dist", "app", "server.js")));
  assert.ok(existsSync(join(copy, "dist", "tests", "turn", "E1.4.test.js")));
});

test("E1.4: typecheck checks the types and writes nothing", () => {
  rmSync(join(copy, "dist"), { recursive: true, force: true });
  assert.equal(npm("typecheck").code, 0);
  assert.equal(existsSync(join(copy, "dist")), false);
  put("probe.ts", typeError);
  const run = npm("typecheck");
  drop("probe.ts");
  assert.notEqual(run.code, 0);
  assert.match(run.out, /probe\.ts.*TS2322/);
  assert.equal(existsSync(join(copy, "dist")), false);
});

test("E1.4: format:check runs Prettier in check mode over the repo", () => {
  assert.equal(npm("format:check").code, 0);
  put("probe.json", '{"a":1}\n');
  const run = npm("format:check");
  const after = readFileSync(join(copy, "probe.json"), "utf8");
  drop("probe.json");
  assert.notEqual(run.code, 0);
  assert.match(run.out, /probe\.json/);
  assert.equal(after, '{"a":1}\n');
});

test("E1.4: lint runs ESLint over the code and then format:check", () => {
  const clean = npm("lint");
  assert.equal(clean.code, 0);
  assert.ok(ran(clean, "lint") < ran(clean, "format:check"));
  put("probe.ts", lintError);
  const code = npm("lint");
  drop("probe.ts");
  assert.notEqual(code.code, 0);
  assert.match(code.out, /probe\.ts[\s\S]*no-unused-vars/);
  put("probe.json", '{"a":1}\n');
  const format = npm("lint");
  drop("probe.json");
  assert.notEqual(format.code, 0);
  assert.match(format.out, /probe\.json/);
});

test("E1.4: gate runs lint, typecheck and build, in that order", () => {
  const run = npm("gate");
  assert.equal(run.code, 0);
  assert.ok(ran(run, "lint") >= 0);
  assert.ok(ran(run, "lint") < ran(run, "typecheck"));
  assert.ok(ran(run, "typecheck") < ran(run, "build"));
});

test("E1.4: gate stops at the first that fails", () => {
  put("probe.ts", lintError);
  const lint = npm("gate");
  put("probe.ts", typeError);
  const types = npm("gate");
  drop("probe.ts");
  assert.notEqual(lint.code, 0);
  assert.equal(ran(lint, "typecheck"), -1);
  assert.equal(ran(lint, "build"), -1);
  assert.notEqual(types.code, 0);
  assert.ok(ran(types, "typecheck") >= 0);
  assert.equal(ran(types, "build"), -1);
});

test("E1.4: test:turn runs the turn tests of the lines it is given", () => {
  put("tests/turn/T1.test.ts", passing);
  put("tests/turn/T2.test.ts", failing);
  const pass = npm("test:turn", "--", "T1");
  assert.equal(pass.code, 0, pass.out);
  assert.match(pass.out, /pass 1/);
  assert.ok(existsSync(join(copy, "dist", "tests", "turn", "T1.test.js")));
  assert.notEqual(npm("test:turn", "--", "T1", "T2").code, 0);
  const missing = npm("test:turn", "--", "T1", "T9");
  assert.notEqual(missing.code, 0);
  assert.match(missing.out, /T9/);
});

test("E1.4: test:section runs the section tests of the sections it is given", () => {
  put("tests/section/91.test.ts", passing);
  put("tests/section/92.test.ts", failing);
  const pass = npm("test:section", "--", "91");
  assert.equal(pass.code, 0, pass.out);
  assert.match(pass.out, /pass 1/);
  assert.ok(existsSync(join(copy, "dist", "tests", "section", "91.test.js")));
  assert.notEqual(npm("test:section", "--", "91", "92").code, 0);
  const missing = npm("test:section", "--", "91", "99");
  assert.notEqual(missing.code, 0);
  assert.match(missing.out, /99/);
});

// ci/order.mjs names the tests of a push (E1.10). A push is given here in
// GitHub's own form, the event file that GITHUB_EVENT_PATH names, at commits
// made in the copy; outside a push, ci/order.mjs names no test.
const event = `${copy}.event.json`;
after(() => rmSync(event, { force: true }));

const head = (): string =>
  execFileSync("git", ["rev-parse", "HEAD"], {
    cwd: copy,
    encoding: "utf8",
  }).trim();

function commit(message: string): string {
  execFileSync("git", ["add", "-A"], { cwd: copy });
  execFileSync(
    "git",
    [
      "-c",
      "user.name=E1.4",
      "-c",
      "user.email=E1.4@localhost",
      "-c",
      "commit.gpgsign=false",
      "commit",
      "-q",
      "-m",
      message,
    ],
    { cwd: copy },
  );
  return head();
}

function outside(): void {
  for (const name of Object.keys(env)) {
    if (name.startsWith("GITHUB_")) delete env[name];
  }
}

function pushed(before: string): void {
  writeFileSync(
    event,
    JSON.stringify({ ref: "refs/heads/main", before, after: head() }),
  );
  env.GITHUB_EVENT_NAME = "push";
  env.GITHUB_EVENT_PATH = event;
}

test("E1.4: outside a push, ci/order.mjs names no test", () => {
  outside();
  for (const kind of ["turn", "section"]) {
    const named = execFileSync("node", [join(copy, "ci", "order.mjs"), kind], {
      cwd: copy,
      encoding: "utf8",
      env,
    });
    assert.equal(named.trim(), "", kind);
  }
});

test("E1.4: ci runs gate, then the tests ci/order.mjs names", () => {
  outside();
  const plain = npm("ci");
  assert.equal(plain.code, 0, plain.out);
  assert.ok(ran(plain, "gate") >= 0);
  assert.equal(ran(plain, "test:turn"), -1);
  assert.equal(plain.last, "ci passed");

  put("tests/turn/T1.test.ts", passing);
  put("tests/turn/T2.test.ts", failing);
  const before = commit("the turn tests T1 and T2");
  put("probe.txt", "work\n");
  commit("work\n\nSpec: T1");
  pushed(before);
  const named = npm("ci");
  assert.equal(named.code, 0, named.out);
  assert.ok(ran(named, "gate") < ran(named, "test:turn"));
  assert.match(named.out, /pass 1/);
  assert.equal(named.last, "ci passed");

  const start = head();
  put("probe.txt", "more work\n");
  commit("more work\n\nSpec: T2");
  pushed(start);
  const failed = npm("ci");
  assert.notEqual(failed.code, 0);
  assert.match(failed.out, /fail 1/);
  assert.equal(failed.last, "ci failed");
  outside();

  put("probe.ts", lintError);
  const broken = npm("ci");
  drop("probe.ts");
  assert.notEqual(broken.code, 0);
  assert.match(broken.out, /no-unused-vars/);
  assert.equal(broken.last, "ci failed");
});

test("E1.4: start starts the web app from dist/", () => {
  const file = /^node (dist\/\S+)$/.exec(scripts.start)?.[1];
  assert.ok(file, scripts.start);
  assert.ok(existsSync(join(copy, file)));
});

test("E1.4: the checks of the audit, lint and typecheck, run no test", () => {
  for (const name of ["lint", "typecheck", "format:check"]) {
    assert.doesNotMatch(scripts[name], /test/, name);
  }
});
