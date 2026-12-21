// Turn test of E1.8: deploy/pin-back.sh, for when a version of Keel that went
// live is bad. The droplet is never reached: DEPLOY_HOST is droplet.invalid, a
// name that never resolves (RFC 6761). What the script does on the droplet is
// shown live by the judge, not faked here (E0.3); this test reads the part of
// the script that runs there.
import { strict as assert } from "node:assert";
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";

const root = resolve(__dirname, "../../..");
const pinBack = join(root, "deploy", "pin-back.sh");

type Run = { code: number | null; out: string };

function run(settings: Record<string, string>): Run {
  const env = { ...process.env };
  delete env.DEPLOY_HOST;
  delete env.DEPLOY_USER;
  const done = spawnSync(pinBack, [], {
    cwd: root,
    encoding: "utf8",
    env: { ...env, ...settings },
  });
  return { code: done.status, out: done.stdout + done.stderr };
}

// The part of pin-back.sh that runs on the droplet: the text of back='...'.
function back(): string {
  const script = readFileSync(pinBack, "utf8");
  const open = script.indexOf("\nback='");
  assert.ok(
    open >= 0,
    "pin-back.sh has back='...', the part run on the droplet",
  );
  const start = open + "\nback='".length;
  return script.slice(start, script.indexOf("'", start));
}

test("E1.8: deploy/pin-back.sh is in git as a script that runs", () => {
  const entry = execFileSync(
    "git",
    ["ls-files", "--stage", "deploy/pin-back.sh"],
    { cwd: root, encoding: "utf8" },
  );
  assert.match(entry, /^100755 /);
});

test("E1.8: it reaches the droplet by DEPLOY_HOST and DEPLOY_USER, and puts no host in the repo", () => {
  const noHost = run({ DEPLOY_USER: "deploy" });
  assert.notEqual(noHost.code, 0, noHost.out);
  assert.match(noHost.out, /DEPLOY_HOST/);
  assert.doesNotMatch(noHost.out, /droplet\.invalid/);

  const noUser = run({ DEPLOY_HOST: "droplet.invalid" });
  assert.notEqual(noUser.code, 0, noUser.out);
  assert.match(noUser.out, /DEPLOY_USER/);
  assert.doesNotMatch(noUser.out, /droplet\.invalid/);

  const both = run({ DEPLOY_HOST: "droplet.invalid", DEPLOY_USER: "deploy" });
  assert.notEqual(both.code, 0, both.out);
  assert.match(both.out, /deploy@droplet\.invalid/);

  const script = readFileSync(pinBack, "utf8");
  assert.doesNotMatch(script, /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/);
  assert.doesNotMatch(script, /-----BEGIN [A-Z ]*PRIVATE KEY-----/);
});

test("E1.8: the part run on the droplet is bash that parses", () => {
  const done = spawnSync("bash", ["-n", "-c", back()], { encoding: "utf8" });
  assert.equal(done.status, 0, done.stderr);
});

test("E1.8: on the droplet it repoints current, in one act, to the release that previous names, then restarts keel.service", () => {
  const part = back();
  const read = part.indexOf('readlink "$k/previous"');
  assert.ok(read >= 0, "it reads the link previous");

  const repoint = 'mv -T "$k/current.new" "$k/current"';
  assert.equal(part.split(repoint).length - 1, 1, "one rename over current");
  const at = part.indexOf(repoint);
  assert.ok(read < at, "previous is read before current is repointed");

  const restart = "systemctl restart keel.service";
  assert.equal(part.split(restart).length - 1, 1, "one restart");
  assert.ok(part.indexOf(restart) > at, "the restart comes after the repoint");

  const refused = part.indexOf("refused");
  assert.ok(
    refused >= 0 && refused < at,
    "a previous that names no release is refused before current is repointed",
  );
  const nothing = part.indexOf("nothing repointed");
  assert.ok(
    nothing < at,
    "a pin back that repoints nothing ends before the restart",
  );
});

test("E1.8: it changes and removes no release", () => {
  const part = back();
  assert.doesNotMatch(part, /\brm\b/, "no rm");
  assert.doesNotMatch(part, /(^|\s)>>?/m, "no write to a file");
  const acts = part
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /^(ln|mv|cp|touch|tar|chmod|chown|mkdir)\b/.test(line));
  assert.deepEqual(acts, [
    'ln -sfn "$prev" "$k/current.new"',
    'mv -T "$k/current.new" "$k/current"',
  ]);
  const script = readFileSync(pinBack, "utf8");
  assert.doesNotMatch(script, /\brm\b/, "no rm in the script");
});
