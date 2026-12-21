// Section test of section 8 (E8.1 to E8.3): the gates of a block, and the
// observer over every gate. It reads the repo and the handler of the
// observer as files, and calls the web app (`npm start`) with no sign-in. It
// imports no module of app/, local/ or mcp/.
// What it does not show here, and leaves to live judging: the gates held by
// the workers in a turn (the tests of a block first and unchanged, the audit
// before the push, the judge before the pin and the verdict, each tick on the
// own task of the one that ticked it), which a real build shows, and the last
// gate (E8.3): a real spec stack of the owner, not made to try Keel, started
// from the page and built by Keel.
import { strict as assert } from "node:assert";
import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { after, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";

const root = resolve(__dirname, "../../..");
const scratch = mkdtempSync(join(tmpdir(), "keel-section-8-"));
after(() => rmSync(scratch, { recursive: true, force: true }));

const git = (...args: string[]): string =>
  execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
const tracked = (path: string): string[] =>
  git("ls-files", "--", path)
    .split("\n")
    .filter((line) => line !== "");

function freePort(): Promise<number> {
  return new Promise((done) => {
    const probe = createServer().listen(0, "127.0.0.1", () => {
      const { port } = probe.address() as { port: number };
      probe.close(() => done(port));
    });
  });
}

function stop(child: ChildProcess): Promise<void> {
  return new Promise((done) => {
    if (child.exitCode !== null || child.signalCode !== null) {
      done();
      return;
    }
    child.on("exit", () => done());
    process.kill(-(child.pid as number), "SIGTERM");
  });
}

test("section 8: on every call to Keel the sign-in is checked", async () => {
  const port = await freePort();
  const child = spawn("npm", ["start"], {
    cwd: root,
    env: {
      ...process.env,
      KEEL_HOST: "127.0.0.1",
      KEEL_PORT: String(port),
      KEEL_DATA: scratch,
    },
    detached: true,
  });
  let log = "";
  child.stdout.on("data", (chunk: Buffer) => (log += chunk.toString()));
  child.stderr.on("data", (chunk: Buffer) => (log += chunk.toString()));
  const url = `http://127.0.0.1:${port}/keel/api`;
  try {
    let up = false;
    for (let i = 0; i < 300 && !up; i += 1) {
      if (child.exitCode !== null) break;
      try {
        up = (await fetch(`${url}/version`)).status === 200;
      } catch {
        await sleep(100);
      }
    }
    assert.ok(up, `npm start did not answer:\n${log}`);
    for (const [method, path] of [
      ["POST", "/logout"],
      ["GET", "/local/stream"],
      ["POST", "/local/reply"],
      ["POST", "/worker/start"],
      ["POST", "/worker/kill"],
      ["GET", "/workers"],
      ["POST", "/say"],
      ["GET", "/said?after=0"],
      ["GET", "/wait"],
      ["POST", "/tokens"],
      ["GET", "/status"],
      ["POST", "/build/start"],
      ["POST", "/build/stop"],
      ["GET", "/settings"],
      ["POST", "/settings/signin"],
      ["POST", "/settings/cancel"],
      ["POST", "/settings/flow"],
      ["POST", "/settings/use"],
      ["POST", "/settings/thing"],
      ["POST", "/settings/git"],
      ["POST", "/settings/manifold"],
      ["POST", "/settings/tests-first"],
      ["GET", "/thing?name=live-host"],
      ["POST", "/sheet/new"],
      ["POST", "/sheet/tick"],
      ["GET", "/sheet"],
      ["POST", "/sheet/edit"],
      ["POST", "/sheet/commit"],
      ["POST", "/git/push"],
      ["GET", `/git/pushed?commit=${"d".repeat(64)}`],
      ["POST", "/git/pin"],
      ["POST", "/git/pin-back"],
      ["GET", "/manifold"],
    ]) {
      const answer = await fetch(`${url}${path}`, {
        method,
        headers: { "content-type": "application/json" },
        body: method === "POST" ? "{}" : undefined,
      });
      assert.deepEqual(
        { status: answer.status, body: await answer.json() },
        { status: 401, body: { error: "Sign in." } },
        `${method} ${path}`,
      );
    }
  } finally {
    await stop(child);
  }
});

test("section 8: every section has its section test but section 1, and git runs them by the workflow of the runner on GitHub", () => {
  assert.deepEqual(
    tracked("tests/section/"),
    ["2", "3", "4", "5", "6", "7", "8"].map(
      (n) => `tests/section/${n}.test.ts`,
    ),
  );
  assert.deepEqual(tracked(".github/workflows/ci.yml"), [
    ".github/workflows/ci.yml",
  ]);
  assert.match(
    git("remote", "get-url", "origin"),
    /[/:]Thesis-Web\/Keel(\.git)?$/,
  );
});

test("section 8: at the end of What you watch, the observer looks at each gate for the six things, and says what it finds to the audit, the judge and the orch", () => {
  const lines = readFileSync(join(root, "handlers/observer.md"), "utf8").split(
    "\n",
  );
  let fenced = false;
  const heads: { level: number; title: string; at: number }[] = [];
  lines.forEach((line, at) => {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    const heading = fenced ? null : /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (heading)
      heads.push({ level: heading[1].length, title: heading[2], at });
  });
  const at = heads.findIndex(({ title }) => title === "What you watch");
  assert.notEqual(at, -1, "handlers/observer.md has no part What you watch");
  const end = heads.slice(at + 1).find(({ level }) => level <= heads[at].level);
  const text = lines
    .slice(heads[at].at + 1, end?.at ?? lines.length)
    .join("\n")
    .toLowerCase();
  for (const word of [
    "workaround",
    "skipped",
    "wrong",
    "cheat",
    "not wired",
    "observed live",
    "gate",
    "audit",
    "judge",
    "orch",
  ]) {
    assert.ok(text.includes(word), `What you watch does not name ${word}`);
  }
});
