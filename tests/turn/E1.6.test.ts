// Turn test of E1.6: deploy/ship.sh, the CD of this build, with two steps,
// release and pin. Each run is in a copy of the repo made for this test, with a
// git of its own. The droplet is never reached: DEPLOY_HOST is droplet.invalid,
// a name that never resolves (RFC 6761). What the script does on the droplet is
// shown live by the judge, not faked here (E0.3).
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
const copy = mkdtempSync(join(tmpdir(), "keel-E1.6-"));
const ship = join(copy, "deploy", "ship.sh");
const droplet = { DEPLOY_HOST: "droplet.invalid", DEPLOY_USER: "deploy" };

type Run = { code: number | null; out: string; last: string };

function run(args: string[], settings: Record<string, string>): Run {
  const env = { ...process.env };
  delete env.DEPLOY_HOST;
  delete env.DEPLOY_USER;
  const done = spawnSync(ship, args, {
    cwd: copy,
    encoding: "utf8",
    env: { ...env, ...settings },
  });
  const lines = done.stdout.trim().split("\n");
  return {
    code: done.status,
    out: done.stdout + done.stderr,
    last: lines[lines.length - 1],
  };
}

const git = (...args: string[]): string =>
  execFileSync(
    "git",
    [
      "-c",
      "user.name=E1.6",
      "-c",
      "user.email=E1.6@localhost",
      "-c",
      "commit.gpgsign=false",
      ...args,
    ],
    { cwd: copy, encoding: "utf8" },
  ).trim();

// A release that is refused: it fails, says cd failed, and never goes to the
// droplet.
function refused(done: Run): void {
  assert.notEqual(done.code, 0, done.out);
  assert.equal(done.last, "cd failed", done.out);
  assert.doesNotMatch(done.out, /droplet\.invalid/);
}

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
  git("init", "-q", "-b", "main", "--object-format=sha256");
  git("add", "-A");
  git("commit", "-q", "-m", "the copy of the turn test of E1.6");
});

after(() => rmSync(copy, { recursive: true, force: true }));

test("E1.6: deploy/ship.sh is in git as a script that runs", () => {
  const entry = execFileSync("git", ["ls-files", "--stage", "deploy/ship.sh"], {
    cwd: root,
    encoding: "utf8",
  });
  assert.match(entry, /^100755 /);
});

test("E1.6: it reaches the droplet by DEPLOY_HOST and DEPLOY_USER", () => {
  const noHost = run(["release"], { DEPLOY_USER: "deploy" });
  refused(noHost);
  assert.match(noHost.out, /DEPLOY_HOST/);

  const noUser = run(["release"], { DEPLOY_HOST: "droplet.invalid" });
  refused(noUser);
  assert.match(noUser.out, /DEPLOY_USER/);

  const pin = run(["pin", git("rev-parse", "HEAD")], {
    DEPLOY_HOST: "droplet.invalid",
  });
  assert.notEqual(pin.code, 0);
  assert.match(pin.out, /DEPLOY_USER/);
});

test("E1.6: it puts no cred and no host in the repo", () => {
  const script = readFileSync(join(root, "deploy", "ship.sh"), "utf8");
  assert.doesNotMatch(script, /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/);
  const files = execFileSync("git", ["ls-files"], {
    cwd: root,
    encoding: "utf8",
  })
    .split("\n")
    .filter((file) => file && existsSync(join(root, file)));
  for (const file of files) {
    const text = readFileSync(join(root, file), "utf8");
    assert.doesNotMatch(text, /-----BEGIN [A-Z ]*PRIVATE KEY-----/, file);
  }
});

test("E1.6: release refuses anything uncommitted", () => {
  writeFileSync(
    join(copy, "README.md"),
    readFileSync(join(copy, "README.md"), "utf8") + "\nchanged\n",
  );
  refused(run(["release"], droplet));
  git("checkout", "-q", "--", "README.md");

  writeFileSync(join(copy, "probe.txt"), "not committed\n");
  refused(run(["release"], droplet));
  rmSync(join(copy, "probe.txt"));
});

test("E1.6: release refuses a commit that is not on main", () => {
  git("checkout", "-q", "-b", "side");
  git("commit", "-q", "--allow-empty", "-m", "a commit that is not on main");
  refused(run(["release"], droplet));
  git("checkout", "-q", "main");
  git("branch", "-q", "-D", "side");
});

test("E1.6: release builds the commit, then copies it to its release folder on the droplet", () => {
  const commit = git("rev-parse", "HEAD");
  assert.equal(existsSync(join(copy, "dist")), false);
  const done = run(["release"], droplet);
  assert.equal(
    readFileSync(join(copy, "dist", "commit"), "utf8").trim(),
    commit,
  );
  assert.ok(existsSync(join(copy, "dist", "app", "server.js")));
  assert.ok(
    done.out.includes(`/home/deploy/keel/releases/${commit}/`),
    done.out,
  );
  assert.match(done.out, /deploy@droplet\.invalid/);
  assert.notEqual(done.code, 0);
  assert.equal(done.last, "cd failed", done.out);
});

test("E1.6: pin takes the full commit and goes to the droplet with it", () => {
  const commit = git("rev-parse", "HEAD");
  for (const args of [
    ["pin"],
    ["pin", commit.slice(0, 12)],
    ["pin", `${commit};`],
  ]) {
    const done = run(args, droplet);
    assert.notEqual(done.code, 0, args.join(" "));
    assert.doesNotMatch(done.out, /droplet\.invalid/);
  }
  const done = run(["pin", commit], droplet);
  assert.notEqual(done.code, 0);
  assert.match(done.out, /droplet\.invalid/);
});
