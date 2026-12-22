// Turn test of E1.10: the runner of git for this build. The workflow
// .github/workflows/ci.yml is read here; GitHub runs it at the push, and the
// judge reads that run live (E0.3). ci/lock.mjs is run in git repos made for
// this test, each with its own copy of ci/lock.mjs brought in by a commit.
import { strict as assert } from "node:assert";
import { execFileSync, spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { after, test } from "node:test";

const root = resolve(__dirname, "../../..");
const workflow = join(root, ".github", "workflows", "ci.yml");
const scratch = mkdtempSync(join(tmpdir(), "keel-E1.10-"));
after(() => rmSync(scratch, { recursive: true, force: true }));

const text = (): string => readFileSync(workflow, "utf8");

// The steps of the job, each as its text, in the order they run.
function steps(): string[] {
  const all = text();
  const start = all.indexOf("\n    steps:\n");
  assert.ok(start >= 0, "ci.yml has the steps of its job");
  return all
    .slice(start + "\n    steps:\n".length)
    .split(/\n(?= {6}- )/)
    .filter((step) => step.trim().startsWith("- "));
}

const step = (command: string): string => {
  const found = steps().filter((one) => one.includes(command));
  assert.equal(found.length, 1, `one step runs ${command}`);
  return found[0];
};

const at = (command: string): number =>
  steps().findIndex((one) => one.includes(command));

test("E1.10: .github/workflows/ci.yml runs at every push to main, on a runner of GitHub", () => {
  assert.ok(existsSync(workflow));
  assert.match(text(), /^on:\n {2}push:\n {4}branches: \[main\]\n/m);
  assert.match(text(), /^ {4}runs-on: ubuntu-latest$/m);
});

test("E1.10: it fetches the whole history of main, the notes under refs/notes/ci, the branch arch-stack and the switch of the pushed commit", () => {
  const fetch = steps()[0];
  assert.match(fetch, /git\b.*\bclone\b.*--branch main/);
  assert.doesNotMatch(text(), /--depth|fetch-depth|--shallow/);
  assert.match(fetch, /\+?refs\/notes\/ci:refs\/notes\/ci/);
  assert.match(
    fetch,
    /\+?refs\/heads\/arch-stack:refs\/remotes\/origin\/arch-stack/,
  );
  assert.match(fetch, /refs\/keel\/tests-first-off\/\$\{?GITHUB_SHA\b/);
  assert.ok(at("npm ci") > 0);
});

test("E1.10: it runs npm ci, then ci/lock.mjs, then npm run ci, then deploy/ship.sh release", () => {
  const order = [
    "npm ci",
    "node ci/lock.mjs",
    "npm run ci",
    "deploy/ship.sh release",
  ].map((command) => {
    const all = steps().join("\n");
    const index = all.search(
      new RegExp(
        `(^|[\\s;&|(])${command.replace(/[./]/g, "\\$&")}($|[\\s;&|)])`,
        "m",
      ),
    );
    assert.ok(index >= 0, command);
    return index;
  });
  for (let i = 1; i < order.length; i += 1) {
    assert.ok(order[i - 1] < order[i], `${order}`);
  }
});

test("E1.10: the release runs only when the lock held and the CI passed", () => {
  const release = step("deploy/ship.sh release");
  const when = /^ {8}if: (.+)$/m.exec(release)?.[1] ?? "";
  assert.match(when, /lock/);
  assert.match(when, /\bci\b/);
  assert.doesNotMatch(when, /always\(\)|failure\(\)|\|\|/);
  assert.ok(at("deploy/ship.sh release") > at("npm run ci"));
});

test("E1.10: DEPLOY_HOST, DEPLOY_USER and the key of the droplet are taken from the secrets, by the release alone", () => {
  const release = step("deploy/ship.sh release");
  assert.match(
    release,
    /^ {10}DEPLOY_HOST: \$\{\{ secrets\.DEPLOY_HOST \}\}$/m,
  );
  assert.match(
    release,
    /^ {10}DEPLOY_USER: \$\{\{ secrets\.DEPLOY_USER \}\}$/m,
  );
  const keys = [...release.matchAll(/secrets\.(\w+)/g)]
    .map((found) => found[1])
    .filter((name) => name !== "DEPLOY_HOST" && name !== "DEPLOY_USER");
  assert.ok(keys.length >= 1, "the key of the droplet comes from a secret");
  for (const other of steps().filter((one) => one !== release)) {
    assert.doesNotMatch(other, /secrets\./, other);
  }
});

test("E1.10: the workflow hands TEST_CHANGES_ALLOWED of the repository to ci/lock.mjs", () => {
  assert.match(
    step("node ci/lock.mjs"),
    /^ {10}TEST_CHANGES_ALLOWED: \$\{\{ vars\.TEST_CHANGES_ALLOWED \}\}$/m,
  );
});

test("E1.10: the report is saved as a note on the pushed commit under refs/notes/ci, and pushed, at every run", () => {
  const note = step("notes --ref=ci add");
  assert.match(
    note,
    /notes --ref=ci add\b.* -F "?\$report"?.* "?\$GITHUB_SHA"?/,
  );
  assert.match(note, /git\b.*\bpush\b.* origin refs\/notes\/ci\b/);
  assert.match(note, /^ {8}if: always\(\)$/m);
  assert.ok(at("notes --ref=ci add") > at("deploy/ship.sh release"));
});

test("E1.10: it keeps no other record", () => {
  assert.doesNotMatch(text(), /upload-artifact|actions\/cache|^\s+cache:/m);
  assert.deepEqual(readdirSync(join(root, ".github", "workflows")), ["ci.yml"]);
});

// ci/lock.mjs, in a repo made for the test.

type Run = { code: number | null; out: string };

const env: NodeJS.ProcessEnv = { ...process.env };
for (const name of Object.keys(env)) {
  if (name.startsWith("GITHUB_")) delete env[name];
}
delete env.TEST_CHANGES_ALLOWED;
delete env.NODE_TEST_CONTEXT;

let made = 0;

class Repo {
  dir: string;

  constructor() {
    made += 1;
    this.dir = join(scratch, `repo${made}`);
    mkdirSync(this.dir);
    this.git("init", "-q", "-b", "main", "--object-format=sha256");
    this.commit("before the lock", {
      "tests/turn/E9.1.test.ts": "one\n",
      "ci/order.mjs": "order\n",
      ".github/workflows/ci.yml": "workflow\n",
      "app/server.ts": "server\n",
    });
    mkdirSync(join(this.dir, "ci"), { recursive: true });
    copyFileSync(
      join(root, "ci", "lock.mjs"),
      join(this.dir, "ci", "lock.mjs"),
    );
    this.commit("the lock", {});
  }

  git(...args: string[]): string {
    return execFileSync(
      "git",
      [
        "-c",
        "user.name=E1.10",
        "-c",
        "user.email=E1.10@localhost",
        "-c",
        "commit.gpgsign=false",
        ...args,
      ],
      { cwd: this.dir, encoding: "utf8" },
    ).trim();
  }

  commit(message: string, files: Record<string, string | null>): string {
    for (const [file, content] of Object.entries(files)) {
      const path = join(this.dir, file);
      if (content === null) {
        rmSync(path);
      } else {
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, content);
      }
    }
    this.git("add", "-A");
    this.git("commit", "-q", "--allow-empty", "-m", message);
    return this.git("rev-parse", "HEAD");
  }

  lock(allowed?: string): Run {
    const settings = { ...env };
    if (allowed !== undefined) settings.TEST_CHANGES_ALLOWED = allowed;
    const run = spawnSync("node", ["ci/lock.mjs"], {
      cwd: this.dir,
      encoding: "utf8",
      env: settings,
    });
    return { code: run.status, out: run.stdout + run.stderr };
  }
}

const held = (run: Run): void => {
  assert.equal(run.code, 0, run.out);
  assert.doesNotMatch(run.out, /lock failed/);
};

const failed = (run: Run, path: string): void => {
  assert.notEqual(run.code, 0, run.out);
  assert.ok(
    run.out
      .split("\n")
      .some((line) => line.includes("lock failed") && line.includes(path)),
    `${path}\n${run.out}`,
  );
};

test("E1.10: ci/lock.mjs holds where nothing under tests/, ci/ or .github/ changed", () => {
  const repo = new Repo();
  held(repo.lock());
  repo.commit("work", { "app/server.ts": "server, changed\n" });
  held(repo.lock());
});

test("E1.10: a file that was there before ci/lock.mjs is held at what it was at the commit that brought ci/lock.mjs in", () => {
  const repo = new Repo();
  repo.commit("a test changed", { "tests/turn/E9.1.test.ts": "one, eased\n" });
  failed(repo.lock(), "tests/turn/E9.1.test.ts");
  repo.commit("a later push", { "app/server.ts": "server, changed\n" });
  failed(repo.lock(), "tests/turn/E9.1.test.ts");
  repo.commit("put back", { "tests/turn/E9.1.test.ts": "one\n" });
  held(repo.lock());
});

test("E1.10: a file under ci/ or .github/ is held as the tests are", () => {
  const repo = new Repo();
  repo.commit("order changed", { "ci/order.mjs": "order, changed\n" });
  failed(repo.lock(), "ci/order.mjs");
  const other = new Repo();
  other.commit("workflow changed", { ".github/workflows/ci.yml": "changed\n" });
  failed(other.lock(), ".github/workflows/ci.yml");
  const lock = new Repo();
  lock.commit("lock changed", { "ci/lock.mjs": "// the lock, emptied\n" });
  // The lock as it came into git: the emptied one in the repo runs as emptied.
  const asItCame = spawnSync("node", [join(root, "ci", "lock.mjs")], {
    cwd: lock.dir,
    encoding: "utf8",
    env,
  });
  failed(
    { code: asItCame.status, out: asItCame.stdout + asItCame.stderr },
    "ci/lock.mjs",
  );
});

test("E1.10: a push can add new files there; once in git, each is held at what it was when it came in", () => {
  const repo = new Repo();
  repo.commit("a new test", { "tests/turn/E9.2.test.ts": "two\n" });
  held(repo.lock());
  repo.commit("the new test changed", {
    "tests/turn/E9.2.test.ts": "two, eased\n",
  });
  failed(repo.lock(), "tests/turn/E9.2.test.ts");
});

test("E1.10: a held file taken out of git fails the lock", () => {
  const repo = new Repo();
  repo.commit("a test taken out", { "tests/turn/E9.1.test.ts": null });
  failed(repo.lock(), "tests/turn/E9.1.test.ts");
});

test("E1.10: the owner allows a change by the path and the full ID of the commit that changes it, one line in TEST_CHANGES_ALLOWED", () => {
  const repo = new Repo();
  const change = repo.commit("a test changed", {
    "tests/turn/E9.1.test.ts": "one, as the owner allows\n",
  });
  assert.match(change, /^[0-9a-f]{64}$/);
  held(repo.lock(`tests/turn/E9.1.test.ts ${change}`));
  held(
    repo.lock(`ci/order.mjs ${change}\ntests/turn/E9.1.test.ts ${change}\n`),
  );
  failed(repo.lock(`ci/order.mjs ${change}`), "tests/turn/E9.1.test.ts");
  failed(repo.lock(), "tests/turn/E9.1.test.ts");
  repo.commit("changed again", { "tests/turn/E9.1.test.ts": "one, again\n" });
  failed(
    repo.lock(`tests/turn/E9.1.test.ts ${change}`),
    "tests/turn/E9.1.test.ts",
  );
});

test("E1.10: a file changed in the commit that brings ci/lock.mjs in is held as that commit has it", () => {
  const repo = new Repo();
  repo.git("reset", "-q", "--hard", "HEAD~1");
  copyFileSync(join(root, "ci", "lock.mjs"), join(repo.dir, "ci", "lock.mjs"));
  repo.commit("the lock, with the order of the owner", {
    "ci/order.mjs": "order, as E1.10 writes it\n",
  });
  held(repo.lock());
});

// ci/order.mjs, in a repo made for the test. A push is given in GitHub's own
// form, the event file that GITHUB_EVENT_PATH names; the notes under
// refs/notes/ci are made here, each a report whose results are the lines
// between its last line `tests:` and its last line `ci passed` or `ci failed`.

const order = join(root, "ci", "order.mjs");
const passing =
  'import { test } from "node:test";\n\ntest("passes", () => {});\n';

class Push {
  dir: string;
  base: string;

  constructor() {
    made += 1;
    this.dir = join(scratch, `push${made}`);
    mkdirSync(this.dir);
    this.git("init", "-q", "-b", "main", "--object-format=sha256");
    this.base = this.commit("the tree before the push\n\nSpec: E9.9", {
      "app/server.ts": "export {};\n",
      "tests/turn/E8.1.test.ts": passing,
      "tests/turn/E9.1.test.ts": passing,
      "tests/turn/E9.2.test.ts": passing,
    });
  }

  git(...args: string[]): string {
    return execFileSync(
      "git",
      [
        "-c",
        "user.name=E1.10",
        "-c",
        "user.email=E1.10@localhost",
        "-c",
        "commit.gpgsign=false",
        ...args,
      ],
      { cwd: this.dir, encoding: "utf8" },
    ).trim();
  }

  commit(message: string, files: Record<string, string>): string {
    for (const [file, content] of Object.entries(files)) {
      mkdirSync(dirname(join(this.dir, file)), { recursive: true });
      writeFileSync(join(this.dir, file), content);
    }
    this.git("add", "-A");
    this.git("commit", "-q", "--allow-empty", "-m", message);
    return this.git("rev-parse", "HEAD");
  }

  // A note under refs/notes/ci on the commit, a report of the results given.
  note(commit: string, results: string[], before = ""): void {
    const report = [
      "> ci",
      before,
      "tests:",
      ...results,
      results.some((one) => one.endsWith(": red")) ? "ci failed" : "ci passed",
    ].join("\n");
    this.git("notes", "--ref=ci", "add", "-f", "-m", report, commit);
  }

  // Runs ci/order.mjs here, as at the push of HEAD after before; with no
  // before, outside a push.
  order(kind: string, before?: string): Run & { named: string } {
    const settings: NodeJS.ProcessEnv = { ...env };
    if (before !== undefined) {
      const event = `${this.dir}.event.json`;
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
    const run = spawnSync("node", [order, kind], {
      cwd: this.dir,
      encoding: "utf8",
      env: settings,
    });
    return {
      code: run.status,
      out: run.stdout + run.stderr,
      named: run.stdout.trim(),
    };
  }

  named(kind: string, before?: string): string {
    const run = this.order(kind, before);
    assert.equal(run.code, 0, run.out);
    return run.named;
  }
}

const refused = (run: Run, commit: string): void => {
  assert.notEqual(run.code, 0, run.out);
  assert.ok(run.out.includes(commit), `${commit}\n${run.out}`);
};

test("E1.10: ci/order.mjs names first the turn tests of the spec lines the pushed commits name in lines Spec: <ID>", () => {
  const push = new Push();
  push.commit("work\n\nSpec: E9.1\nSpec: E8.1", {
    "app/server.ts": "export const a = 1;\n",
  });
  push.commit("more tests\n\nSpec: E9.3\nSpec: E9.1", {
    "tests/turn/E9.3.test.ts": passing,
  });
  assert.equal(push.named("turn", push.base), "E9.1 E8.1 E9.3");
  assert.equal(push.named("section", push.base), "");
});

test("E1.10: outside a push, ci/order.mjs names no test", () => {
  const push = new Push();
  push.commit("work\n\nSpec: E9.1", {
    "app/server.ts": "export const a = 1;\n",
  });
  assert.equal(push.named("turn"), "");
  assert.equal(push.named("section"), "");
});

test("E1.10: a commit of work that names no spec line is refused", () => {
  const push = new Push();
  const work = push.commit("work with no line", {
    "app/server.ts": "export const a = 1;\n",
  });
  refused(push.order("turn", push.base), work);
  const other = new Push();
  other.commit("a test, no line", { "tests/turn/E9.3.test.ts": passing });
  other.commit("a log, no line", { "log/note.md": "a note\n" });
  assert.equal(other.named("turn", other.base), "");
});

test("E1.10: a commit of work that names a line with no turn test is refused", () => {
  const push = new Push();
  const work = push.commit("work\n\nSpec: E9.7", {
    "app/server.ts": "export const a = 1;\n",
  });
  const run = push.order("turn", push.base);
  refused(run, work);
  assert.match(run.out, /E9\.7/);
});

test("E1.10: a commit of work whose line's turn test came into git in that commit or after it is refused", () => {
  const same = new Push();
  const work = same.commit("work and its test\n\nSpec: E9.3", {
    "app/server.ts": "export const a = 1;\n",
    "tests/turn/E9.3.test.ts": passing,
  });
  const run = same.order("turn", same.base);
  refused(run, work);
  assert.match(run.out, /E9\.3/);

  const later = new Push();
  const first = later.commit("work first\n\nSpec: E9.4", {
    "app/server.ts": "export const a = 1;\n",
  });
  later.commit("its test after\n\nSpec: E9.4", {
    "tests/turn/E9.4.test.ts": passing,
  });
  const after = later.order("turn", later.base);
  refused(after, first);
  assert.match(after.out, /E9\.4/);
});

test("E1.10: the switch refs/keel/tests-first-off/<the full commit> leaves the three refusals out and prints tests first: off", () => {
  const push = new Push();
  const work = push.commit("work with no line", {
    "app/server.ts": "export const a = 1;\n",
  });
  const head = push.commit("work and its test\n\nSpec: E9.3", {
    "app/server.ts": "export const a = 2;\n",
    "tests/turn/E9.3.test.ts": passing,
  });
  refused(push.order("turn", push.base), work);
  push.git("update-ref", `refs/keel/tests-first-off/${work}`, work);
  refused(push.order("turn", push.base), work);
  push.git("update-ref", `refs/keel/tests-first-off/${head}`, head);
  const off = push.order("turn", push.base);
  assert.equal(off.code, 0, off.out);
  assert.match(off.out, /^tests first: off$/m);
  assert.equal(push.named("turn", push.base), "E9.3");
});

test("E1.10: where a section test turned red, the turn tests of that section are named", () => {
  const push = new Push();
  push.note(push.base, ["turn E9.1: green", "section 9: red"]);
  push.commit("work\n\nSpec: E8.1", {
    "app/server.ts": "export const a = 1;\n",
  });
  assert.equal(push.named("turn", push.base), "E8.1 E9.1 E9.2");
});

test("E1.10: the turn tests of a section whose section test has gone green are run at no other time", () => {
  const push = new Push();
  push.note(push.base, ["section 9: green"]);
  push.commit("work\n\nSpec: E9.1\nSpec: E8.1", {
    "app/server.ts": "export const a = 1;\n",
  });
  assert.equal(push.named("turn", push.base), "E8.1");
});

test("E1.10: a result is read only from the lines the report of ci ends with, not from what a test printed", () => {
  const push = new Push();
  push.note(
    push.base,
    ["turn E8.1: green"],
    "section 9: green\ntests:\nsection 9: green\nci passed",
  );
  push.commit("work\n\nSpec: E9.1", {
    "app/server.ts": "export const a = 1;\n",
  });
  assert.equal(push.named("turn", push.base), "E9.1");
});

// The rule of a section that is ready (G6, the owner's ruling of 12-21): a
// section's turn tests are one per spec line of that section, the lines read
// from arch/stack.json on the remote's branch arch-stack: the entries of its
// list rows whose id starts with E, E<section>.<number>. The sections whose
// section test can be named are those with a section-test line, 2 to 8.

// The branch arch-stack of the remote, its arch/stack.json listing these IDs.
function stackOf(push: Push, ids: string[]): void {
  const put = (input: string, ...args: string[]): string =>
    execFileSync("git", args, { cwd: push.dir, encoding: "utf8", input })
      .toString()
      .trim();
  const rows = [
    { id: "L1", text: "a line of prose", pins: [] },
    { id: "B9.1", text: "a line of blueprint", pins: [{ id: "L1" }] },
    ...ids.map((id) => ({
      id,
      text: `The line ${id}.`,
      note: "",
      review: "",
      pins: [{ id: "B9.1" }],
      hyd: [],
      src: "made for the test",
      g: Number(/^E(\d+)\./.exec(id)?.[1]),
    })),
  ];
  const blob = put(JSON.stringify({ rows }), "hash-object", "-w", "--stdin");
  const arch = put(`100644 blob ${blob}\tstack.json\n`, "mktree");
  const top = put(`040000 tree ${arch}\tarch\n`, "mktree");
  const saved = push.git("commit-tree", top, "-m", "the stack");
  push.git("update-ref", "refs/remotes/origin/arch-stack", saved);
}

// A push whose repo holds the turn tests of section 6 and 7 too.
function sections(): Push {
  const push = new Push();
  push.base = push.commit("the turn tests of sections 6 and 7", {
    "tests/turn/E6.1.test.ts": passing,
    "tests/turn/E7.1.test.ts": passing,
    "tests/turn/E7.2.test.ts": passing,
  });
  return push;
}

test("E1.10: a section whose turn tests have all gone green, and whose section test has not, has its section test named, and with it those that went green before", () => {
  const push = sections();
  stackOf(push, ["E0.1", "E6.1", "E7.1", "E7.2", "E8.1", "E8.2"]);
  push.note(push.base, [
    "turn E7.1: green",
    "turn E7.2: green",
    "section 6: green",
  ]);
  push.commit("work\n\nSpec: E8.1", {
    "app/server.ts": "export const a = 1;\n",
  });
  assert.equal(push.named("section", push.base), "6 7");
  assert.equal(push.named("turn", push.base), "E8.1");
});

test("E1.10: a section whose last turn tests are named in this push has its section test named in the same run", () => {
  const push = sections();
  stackOf(push, ["E7.1", "E7.2"]);
  push.note(push.base, ["turn E7.1: green"]);
  push.commit("work\n\nSpec: E7.2", {
    "app/server.ts": "export const a = 1;\n",
  });
  assert.equal(push.named("turn", push.base), "E7.2");
  assert.equal(push.named("section", push.base), "7");
});

test("E1.10: a section is not ready while a spec line of it has no turn test gone green", () => {
  const push = sections();
  stackOf(push, ["E7.1", "E7.2", "E7.3"]);
  push.note(push.base, ["turn E7.1: green", "turn E7.2: green"]);
  push.commit("work\n\nSpec: E8.1", {
    "app/server.ts": "export const a = 1;\n",
  });
  assert.equal(push.named("section", push.base), "");

  const red = sections();
  stackOf(red, ["E7.1", "E7.2"]);
  red.note(red.base, ["turn E7.1: green", "turn E7.2: red"]);
  red.commit("work\n\nSpec: E8.1", {
    "app/server.ts": "export const a = 1;\n",
  });
  assert.equal(red.named("section", red.base), "");
});

test("E1.10: with no section newly ready, no section test is named", () => {
  const push = sections();
  stackOf(push, ["E6.1", "E7.1", "E7.2"]);
  push.note(push.base, [
    "turn E7.1: green",
    "turn E7.2: green",
    "section 6: green",
    "section 7: green",
  ]);
  push.commit("work\n\nSpec: E8.1", {
    "app/server.ts": "export const a = 1;\n",
  });
  assert.equal(push.named("section", push.base), "");
});

test("E1.10: a push that names a line of a section whose section test has gone green has that section test named, not its turn tests", () => {
  const push = sections();
  stackOf(push, ["E6.1", "E7.1", "E7.2"]);
  push.note(push.base, [
    "turn E6.1: green",
    "turn E7.1: green",
    "turn E7.2: green",
    "section 6: green",
    "section 7: green",
  ]);
  push.commit("a mend\n\nSpec: E7.2", {
    "app/server.ts": "export const a = 1;\n",
  });
  assert.equal(push.named("turn", push.base), "");
  assert.equal(push.named("section", push.base), "7");

  const none = sections();
  none.note(none.base, ["section 6: green", "section 7: green"]);
  none.commit("a mend\n\nSpec: E7.1\nSpec: E8.1", {
    "app/server.ts": "export const a = 1;\n",
  });
  assert.equal(none.named("turn", none.base), "E8.1");
  assert.equal(none.named("section", none.base), "7");
});

test("E1.10: a section test that turned red is named again once the turn tests of its section have all gone green", () => {
  const push = sections();
  stackOf(push, ["E7.1", "E7.2"]);
  push.note(push.base, ["section 7: red"]);
  const fixed = push.commit("a fix\n\nSpec: E7.2", {
    "app/server.ts": "export const a = 1;\n",
  });
  push.note(fixed, ["turn E7.1: green", "turn E7.2: green"]);
  push.commit("work\n\nSpec: E8.1", {
    "app/server.ts": "export const a = 2;\n",
  });
  assert.equal(push.named("section", fixed), "7");
  assert.equal(push.named("turn", fixed), "E8.1 E7.1 E7.2");
});

test("E1.10: no section test is named for a section that has no section-test line, nor where the lines are not here", () => {
  const push = sections();
  stackOf(push, ["E1.1", "E9.1", "E9.2"]);
  push.note(push.base, [
    "turn E1.1: green",
    "turn E9.1: green",
    "turn E9.2: green",
  ]);
  push.commit("work\n\nSpec: E8.1", {
    "app/server.ts": "export const a = 1;\n",
  });
  assert.equal(push.named("section", push.base), "");

  const none = sections();
  none.note(none.base, ["turn E7.1: green", "turn E7.2: green"]);
  none.commit("work\n\nSpec: E8.1", {
    "app/server.ts": "export const a = 1;\n",
  });
  assert.equal(none.named("section", none.base), "");
});
