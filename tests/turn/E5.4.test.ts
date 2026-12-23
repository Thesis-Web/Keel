// Turn test of E5.4: the part answers list with the headless it started that
// are alive at that moment, and tokens with ok true where the worker is alive
// or ok false with its text where it is not. No headless is started here, so
// the list is empty, which is so; a worker named alive, forgotten dead, and a
// count noted on it are left to live judging.
// Hot fix of 12-23 (the Malbolge live test, fault 2 and its addendum): the
// part carries each order the moment it comes, so lists can run at the same
// moment; one that found a worker dead that another had already forgotten
// forgot a living worker in its place (observer-13 was dropped while its
// unit ran, and its folder was left). Here headless that live and one that
// ends are started by the part's own start, with a command made for it, and
// three lists are asked at the same moment.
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
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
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
const state = folder("home/.local/state");
const handlers = folder("handlers");
const repo = folder("the-build");
const remote = folder("remote.git");
for (const name of ["builder", "judge"]) {
  writeFileSync(join(handlers, `${name}.md`), `# ${name}\n`);
}

type Body = Record<string, unknown>;
type Answer = { status: number; body: Body };

const user = "pia";
const password = randomBytes(12).toString("hex");
const passFile = join(scratch, "pia.pass");
writeFileSync(passFile, `${password}\n`, { mode: 0o600 });
const creds = join(scratch, "creds.json");

const git = (cwd: string, ...args: string[]): string =>
  execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
git(remote, "init", "--bare", "-q");
git(repo, "init", "-q", "-b", "main");
git(repo, "config", "user.name", "a user of a turn test");
git(repo, "config", "user.email", "turn-test@keel.invalid");
writeFileSync(join(repo, "README.md"), "A build.\n");
git(repo, "add", "README.md");
git(repo, "commit", "-q", "-m", "The first commit");
git(repo, "push", "-q", remote, "HEAD:refs/heads/main");

// A command of the form a user gives, naming a program that is on no
// machine: no headless is started here, and every order that would run it
// is one the part refuses first.
const headless = `keel-turn-test-starts-no-headless -p "Read the file {prompt}."`;

let port = 0;
let app: ChildProcess | undefined;
let url = "";
let token = "";

function freePort(): Promise<number> {
  return new Promise((done) => {
    const probe = createServer().listen(0, "127.0.0.1", () => {
      const { port: free } = probe.address() as { port: number };
      probe.close(() => done(free));
    });
  });
}

function stop(child: ChildProcess | undefined): Promise<void> {
  return new Promise((done) => {
    if (!child || child.exitCode !== null || child.signalCode !== null) {
      done();
      return;
    }
    child.on("exit", () => done());
    process.kill(-(child.pid as number), "SIGTERM");
  });
}

// `npm start` with KEEL_DATA, ready once /keel/api/version answers.
async function startApp(): Promise<void> {
  if (port === 0) port = await freePort();
  const child = spawn("npm", ["start"], {
    cwd: root,
    env: {
      ...process.env,
      KEEL_HOST: "127.0.0.1",
      KEEL_PORT: String(port),
      KEEL_DATA: data,
    },
    detached: true,
    stdio: "ignore",
  });
  app = child;
  url = `http://127.0.0.1:${port}/keel`;
  for (let i = 0; i < 300 && child.exitCode === null; i += 1) {
    try {
      if ((await fetch(`${url}/api/version`)).status === 200) return;
    } catch {
      // not listening yet
    }
    await sleep(100);
  }
  throw new Error("npm start did not answer");
}

async function call(
  method: "GET" | "POST",
  path: string,
  body?: unknown,
): Promise<Answer> {
  const headers: Record<string, string> = { authorization: `Bearer ${token}` };
  if (body !== undefined) headers["content-type"] = "application/json";
  const answer = await fetch(`${url}/api${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await answer.text();
  try {
    return { status: answer.status, body: JSON.parse(text) as Body };
  } catch {
    return { status: answer.status, body: { text } };
  }
}

function ok(answer: Answer): Body {
  assert.equal(answer.status, 200, JSON.stringify(answer.body));
  return answer.body;
}

async function signIn(): Promise<void> {
  const answer = await fetch(`${url}/api/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: user, password }),
  });
  assert.equal(answer.status, 200);
  token = ((await answer.json()) as { token: string }).token;
}

// The nine settings of the part (E3.11), as a user sets them.
function settings(
  more: Record<string, string | undefined> = {},
): NodeJS.ProcessEnv {
  assert.notEqual(url, "", "the web app of the test is not started");
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    HOME: folder("home"),
    XDG_STATE_HOME: state,
    XDG_RUNTIME_DIR: folder("runtime"),
    KEEL_URL: url,
    KEEL_USER: user,
    KEEL_PASS_FILE: passFile,
    KEEL_CREDS: creds,
    KEEL_HANDLERS: handlers,
    KEEL_HEADLESS: headless,
    KEEL_SYSTEMD: "no",
  };
  delete env.KEEL_PIN;
  delete env.KEEL_PIN_BACK;
  for (const [name, value] of Object.entries(more)) {
    if (value === undefined) delete env[name];
    else env[name] = value;
  }
  return env;
}

let part: ChildProcess | undefined;

// `npm run local`, once it says it is connected.
async function startPart(
  more: Record<string, string | undefined> = {},
): Promise<void> {
  const child = spawn("npm", ["run", "local"], {
    cwd: root,
    env: settings(more),
    detached: true,
  });
  part = child;
  let printed = "";
  child.stdout.on("data", (chunk: Buffer) => (printed += chunk.toString()));
  child.stderr.on("data", (chunk: Buffer) => (printed += chunk.toString()));
  for (let i = 0; i < 300 && child.exitCode === null; i += 1) {
    if (printed.includes(`Keel is connected as ${user}. Open ${url}/`)) {
      return;
    }
    await sleep(100);
  }
  throw new Error(`npm run local did not say it is connected:\n${printed}`);
}

// Makes the account, starts the web app and writes the creds file.
async function setUp(): Promise<void> {
  const made = spawnSync(
    "npm",
    ["run", "account", "--", user, "--pass-file", passFile],
    { cwd: root, env: { ...process.env, KEEL_DATA: data }, encoding: "utf8" },
  );
  assert.equal(made.status, 0, `${made.stdout}${made.stderr}`);
  await startApp();
  writeFileSync(
    creds,
    JSON.stringify({
      arch: `http://127.0.0.1:${await freePort()}`,
      stack: "Keel",
      repo,
      agents: {
        orch: { user: "pia-orch", password: randomBytes(12).toString("hex") },
      },
    }),
    { mode: 0o600 },
  );
  await signIn();
}

after(async () => {
  await stop(part);
  await stop(app);
  rmSync(scratch, { recursive: true, force: true });
});

before(async () => {
  await setUp();
  await startPart();
});

test("E5.4: list answers the living headless the part started: none here", async () => {
  assert.deepEqual(ok(await call("GET", "/workers")), { workers: [] });
  assert.deepEqual(ok(await call("GET", "/status")).workers, []);
});

test("E5.4: tokens for a worker that is not alive is refused with its text", async () => {
  const answer = await call("POST", "/tokens", { tokens: 100 });
  assert.equal(answer.status, 502);
  assert.match(answer.body.error as string, /^No living worker named \S+\.$/);
});

test("E5.4: lists asked at the same moment forget only the headless that died, and never one that lives", async () => {
  type Part = {
    start: (
      setup: Record<string, unknown>,
      order: Record<string, unknown>,
      after: string,
    ) => Promise<{ ok: boolean; worker?: string; error?: string }>;
    list: () => Promise<{ worker: string }[]>;
    killAll: () => Promise<unknown>;
  };
  const part = (await import(
    pathToFileURL(join(root, "dist/local/headless.js")).href
  )) as Part;
  const runs = folder("runs");
  const lived = folder("lived");
  const previous = process.env.XDG_RUNTIME_DIR;
  process.env.XDG_RUNTIME_DIR = runs;
  const setup = {
    url: "http://127.0.0.1:9",
    handlers,
    headless:
      ": {settings}; if grep -q ends {prompt}; then exit 0; fi; exec sleep 300",
    systemd: "no",
    repo: lived,
  };
  const order = {
    role: "builder",
    handler: "builder",
    what: "",
    by: "user",
    machine: { on: false, settings: "" },
    model: null,
  };
  try {
    const names: string[] = [];
    for (const what of ["lives", "lives", "ends"]) {
      const started = await part.start(setup, order, what);
      assert.equal(started.ok, true, started.error);
      names.push(started.worker as string);
    }
    const [first, second, third] = names;
    for (let i = 0; i < 100; i += 1) {
      const alive = await part.list();
      if (!alive.some(({ worker }) => worker === third)) break;
      await sleep(50);
    }
    // The list just made forgot the third; the part is started again with
    // one that ends, and the lists race on it.
    const again = await part.start(setup, order, "ends");
    assert.equal(again.ok, true, again.error);
    await sleep(500);
    const lists = await Promise.all([part.list(), part.list(), part.list()]);
    for (const listed of lists) {
      const living = listed.map(({ worker }) => worker);
      assert.ok(living.includes(first), `${first} forgotten: ${living}`);
      assert.ok(living.includes(second), `${second} forgotten: ${living}`);
    }
    const living = (await part.list()).map(({ worker }) => worker);
    assert.deepEqual(living, [first, second]);
    const folders = readdirSync(runs);
    assert.equal(folders.length, 2, `folders: ${folders}`);
    assert.ok(folders.every((name) => /^keel-builder-[12]-/.test(name)));
  } finally {
    await part.killAll();
    if (previous === undefined) delete process.env.XDG_RUNTIME_DIR;
    else process.env.XDG_RUNTIME_DIR = previous;
  }
});
