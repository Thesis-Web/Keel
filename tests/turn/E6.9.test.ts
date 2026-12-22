// Turn test of E6.9: the check of git that the tests came first has its
// switch in settings. app/settings.ts keeps for each account testsFirst, true
// from the start; settings answers with it; POST /keel/api/settings/tests-first,
// behind the door of the settings, takes { "on": boolean } and saves it; and
// Settings shows it as a switch. The event push carries testsFirst, and where
// it is false the part, before it pushes the branch, pushes the same commit to
// refs/keel/tests-first-off/<the full commit> of the remote; where it is true
// it pushes the branch alone. Here the web app is started locally; the machine
// of the account is played by the test on the stream to read the order, and
// then the part itself is run on a git repo of a build with a bare remote of
// its own, with a KEEL_HEADLESS that starts nothing, since no order here
// starts a headless (E0.3).
import { strict as assert } from "node:assert";
import {
  type ChildProcess,
  execFileSync,
  spawn,
  spawnSync,
} from "node:child_process";
import { randomBytes } from "node:crypto";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { after, before, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";

const root = resolve(__dirname, "../../..");
const scratch = mkdtempSync(join(tmpdir(), "keel-turn-"));
const folder = (name: string): string => {
  const path = join(scratch, name);
  mkdirSync(path, { recursive: true });
  return path;
};
const data = folder("data");
const home = folder("home");
const handlers = folder("handlers");
const repo = folder("build-of-E6.9");
const remote = folder("remote.git");

type Body = Record<string, unknown>;
const user = "uma";
const password = randomBytes(12).toString("hex");
const passFile = join(scratch, "uma.pass");
writeFileSync(passFile, `${password}\n`, { mode: 0o600 });
let app: ChildProcess | null = null;
let url = "";
let token = "";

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

async function call(
  method: "GET" | "POST",
  path: string,
  body?: unknown,
): Promise<{ status: number; body: Body }> {
  const headers: Record<string, string> = { authorization: `Bearer ${token}` };
  if (body !== undefined) headers["content-type"] = "application/json";
  const answer = await fetch(`${url}/api${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: answer.status, body: (await answer.json()) as Body };
}

function ok(answer: { status: number; body: Body }): Body {
  assert.equal(answer.status, 200, JSON.stringify(answer.body));
  return answer.body;
}

const git = (cwd: string, ...args: string[]): string =>
  execFileSync("git", args, { cwd, encoding: "utf8" }).trim();

before(async () => {
  const made = spawnSync(
    "npm",
    ["run", "account", "--", user, "--pass-file", passFile],
    { cwd: root, env: { ...process.env, KEEL_DATA: data }, encoding: "utf8" },
  );
  assert.equal(made.status, 0, `${made.stdout}${made.stderr}`);
  const port = await freePort();
  app = spawn("npm", ["start"], {
    cwd: root,
    env: {
      ...process.env,
      KEEL_HOST: "127.0.0.1",
      KEEL_PORT: String(port),
      KEEL_DATA: data,
    },
    detached: true,
  });
  url = `http://127.0.0.1:${port}/keel`;
  for (let i = 0; i < 300 && token === ""; i += 1) {
    try {
      const answer = await fetch(`${url}/api/login`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: user, password }),
      });
      token = ((await answer.json()) as { token: string }).token;
    } catch {
      await sleep(100);
    }
  }
  assert.ok(token, "npm start did not answer");
});

after(async () => {
  if (app) await stop(app);
  rmSync(scratch, { recursive: true, force: true });
});

test("E6.9: testsFirst is true from the start, also for an account kept before this line", async () => {
  assert.equal(ok(await call("GET", "/settings")).testsFirst, true);
  const file = join(data, "settings.json");
  const all = JSON.parse(readFileSync(file, "utf8")) as Record<string, Body>;
  delete all[user].testsFirst;
  writeFileSync(file, JSON.stringify(all), { mode: 0o600 });
  assert.equal(ok(await call("GET", "/settings")).testsFirst, true);
});

test("E6.9: settings/tests-first takes { on } and saves it", async () => {
  ok(await call("POST", "/settings/tests-first", { on: false }));
  assert.equal(ok(await call("GET", "/settings")).testsFirst, false);
  ok(await call("POST", "/settings/tests-first", { on: true }));
  assert.equal(ok(await call("GET", "/settings")).testsFirst, true);
  const refused = await call("POST", "/settings/tests-first", {});
  assert.equal(refused.status, 400);
  assert.equal(typeof refused.body.error, "string");
  assert.equal(ok(await call("GET", "/settings")).testsFirst, true);
});

test("E6.9: Settings shows the switch and saves it through its route", () => {
  const page = readFileSync(join(root, "app/page/index.html"), "utf8");
  assert.match(page, /["'`/]settings\/tests-first["'`]/);
  assert.match(page, /\.testsFirst\b/);
  assert.match(page, /type\s*[=:]\s*["']checkbox/);
});

test("E6.9: the event push carries testsFirst", async () => {
  ok(await call("POST", "/settings/git", { remote: "origin", branch: "main" }));
  const abort = new AbortController();
  const stream = await fetch(`${url}/api/local/stream`, {
    headers: { authorization: `Bearer ${token}` },
    signal: abort.signal,
  });
  assert.equal(stream.status, 200);
  const reader = (stream.body as ReadableStream<Uint8Array>).getReader();
  const decoder = new TextDecoder();
  let held = "";
  const nextPush = async (): Promise<Body> => {
    for (;;) {
      const end = held.indexOf("\n\n");
      if (end !== -1) {
        const block = held.slice(0, end);
        held = held.slice(end + 2);
        if (/^event: push$/m.test(block)) {
          return JSON.parse(/^data: (.*)$/m.exec(block)?.[1] ?? "") as Body;
        }
        continue;
      }
      const { value, done } = await reader.read();
      if (done) throw new Error("the stream ended");
      held += decoder.decode(value, { stream: true });
    }
  };
  try {
    for (const on of [false, true]) {
      ok(await call("POST", "/settings/tests-first", { on }));
      const commit = (on ? "a" : "b").repeat(40);
      const asked = call("POST", "/git/push", { commit });
      const order = await nextPush();
      assert.equal(order.commit, commit);
      assert.equal(order.testsFirst, on);
      ok(
        await call("POST", "/local/reply", {
          ask: order.ask,
          ok: true,
          accepted: false,
          output: "not pushed",
        }),
      );
      ok(await asked);
    }
  } finally {
    abort.abort();
  }
});

test("E6.9: the part pushes the ref refs/keel/tests-first-off/<commit> before the branch where testsFirst is off, and the branch alone where it is on", async () => {
  git(remote, "init", "--bare", "-q");
  git(repo, "init", "-q", "-b", "main");
  git(repo, "config", "user.name", "the user of E6.9");
  git(repo, "config", "user.email", "e6-9@keel.invalid");
  const commitOf = (text: string): string => {
    writeFileSync(join(repo, "README.md"), `${text}\n`);
    git(repo, "add", "README.md");
    git(repo, "commit", "-q", "-m", text);
    return git(repo, "rev-parse", "HEAD");
  };
  for (const role of ["orch", "builder", "audit", "judge", "observer"]) {
    writeFileSync(join(handlers, `${role}.md`), `# ${role}\n`);
  }
  const creds = join(scratch, "creds.json");
  writeFileSync(
    creds,
    JSON.stringify({
      arch: `http://127.0.0.1:${await freePort()}`,
      stack: "Keel",
      repo,
      agents: {},
    }),
    { mode: 0o600 },
  );
  ok(await call("POST", "/settings/git", { remote, branch: "main" }));

  const part = spawn("npm", ["run", "local"], {
    cwd: root,
    env: {
      ...process.env,
      HOME: home,
      KEEL_URL: url,
      KEEL_USER: user,
      KEEL_PASS_FILE: passFile,
      KEEL_CREDS: creds,
      KEEL_HANDLERS: handlers,
      KEEL_HEADLESS: `keel-turn-test-starts-no-headless -p "Read the file {prompt}." --settings {settings} --model {model}`,
      KEEL_SYSTEMD: "no",
    },
    detached: true,
  });
  let printed = "";
  part.stdout?.on("data", (chunk: Buffer) => (printed += chunk.toString()));
  part.stderr?.on("data", (chunk: Buffer) => (printed += chunk.toString()));
  try {
    let connected = false;
    for (let i = 0; i < 300 && !connected; i += 1) {
      connected = ok(await call("GET", "/status")).connected === true;
      if (!connected) await sleep(100);
    }
    assert.ok(connected, printed);
    const refs = (): string =>
      git(remote, "for-each-ref", "--format=%(refname) %(objectname)");

    ok(await call("POST", "/settings/tests-first", { on: true }));
    const first = commitOf("The first commit of the build");
    const on = ok(await call("POST", "/git/push", { commit: first }));
    assert.equal(on.accepted, true, JSON.stringify(on));
    assert.equal(refs(), `refs/heads/main ${first}`);

    ok(await call("POST", "/settings/tests-first", { on: false }));
    const second = commitOf("The second commit of the build");
    const off = ok(await call("POST", "/git/push", { commit: second }));
    assert.equal(off.accepted, true, JSON.stringify(off));
    assert.deepEqual(refs().split("\n").sort(), [
      `refs/heads/main ${second}`,
      `refs/keel/tests-first-off/${second} ${second}`,
    ]);
  } finally {
    await stop(part);
    ok(await call("POST", "/settings/tests-first", { on: true }));
  }
});
