// Turn test of E5.1: the part of Keel on the machine of the user starts with
// `npm run local`, which runs dist/local/main.js. Without its sign-in, its
// creds file or its headless command with {prompt} in it, with a creds file
// another user can read or that is not Creds, or with a sign-in the web app
// refuses, it prints why and exits 1. Then it signs in, opens the stream and
// says it is connected; when the stream ends it opens it again, signing in
// again where its token is refused; and it starts no headless until it is
// ordered to.
import { strict as assert } from "node:assert";
import {
  type ChildProcess,
  execFileSync,
  spawn,
  spawnSync,
} from "node:child_process";
import { randomBytes } from "node:crypto";
import {
  chmodSync,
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

before(setUp);

after(async () => {
  await stop(part);
  await stop(app);
  rmSync(scratch, { recursive: true, force: true });
});

function refusedToStart(
  more: Record<string, string | undefined>,
  says: string,
): void {
  const run = spawnSync("npm", ["run", "local"], {
    cwd: root,
    env: settings(more),
    encoding: "utf8",
  });
  assert.equal(run.status, 1, `${run.stdout}${run.stderr}`);
  assert.ok(`${run.stdout}${run.stderr}`.includes(says), run.stdout);
}

test("E5.1: package.json has the script local, which runs dist/local/main.js", () => {
  const scripts = (
    JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
      scripts: Record<string, string>;
    }
  ).scripts;
  assert.match(scripts.local, /dist\/local\/main\.js/);
});

test("E5.1: it refuses to start without its settings, with a creds file that is not only the user's, and with a refused sign-in", () => {
  const signInText =
    "Set KEEL_USER and KEEL_PASS_FILE to your sign-in in Keel.";
  refusedToStart({ KEEL_USER: undefined }, signInText);
  refusedToStart({ KEEL_PASS_FILE: undefined }, signInText);
  refusedToStart(
    { KEEL_CREDS: undefined },
    "Set KEEL_CREDS to the path of your creds file.",
  );
  const headlessText =
    "Set KEEL_HEADLESS to the command that starts one headless, with {prompt} in it.";
  refusedToStart({ KEEL_HEADLESS: undefined }, headlessText);
  refusedToStart({ KEEL_HEADLESS: "a-headless -p" }, headlessText);
  const open = join(scratch, "open-creds.json");
  writeFileSync(open, readFileSync(creds));
  chmodSync(open, 0o640);
  refusedToStart(
    { KEEL_CREDS: open },
    `${open} is not a creds file that only you can read.`,
  );
  const notCreds = join(scratch, "not-creds.json");
  writeFileSync(notCreds, JSON.stringify({ arch: "x" }), { mode: 0o600 });
  refusedToStart(
    { KEEL_CREDS: notCreds },
    `${notCreds} is not a creds file that only you can read.`,
  );
  const wrong = join(scratch, "wrong.pass");
  writeFileSync(wrong, "not-the-password-of-pia\n", { mode: 0o600 });
  refusedToStart(
    { KEEL_PASS_FILE: wrong },
    "Check the user name and the password.",
  );
});

test("E5.1: it signs in, opens the stream, says so, and starts no headless", async () => {
  await startPart();
  assert.equal(ok(await call("GET", "/status")).connected, true);
  assert.deepEqual(ok(await call("GET", "/workers")), { workers: [] });
});

test("E5.1: when the stream ends it opens it again, and signs in again where its token is refused", async () => {
  const abort = new AbortController();
  const mine = await fetch(`${url}/api/local/stream`, {
    headers: { authorization: `Bearer ${token}` },
    signal: abort.signal,
  });
  assert.equal(mine.status, 200);
  const reader = (mine.body as ReadableStream<Uint8Array>).getReader();
  const ended = (async (): Promise<boolean> => {
    try {
      while (!(await reader.read()).done) {
        // orders to this stream are not answered
      }
    } catch {
      // ended
    }
    return true;
  })();
  assert.ok(
    await Promise.race([ended, sleep(15000, false, { ref: false })]),
    "the part did not open its stream again",
  );
  abort.abort();

  await stop(app);
  await startApp();
  await signIn();
  let connected = false;
  for (let i = 0; i < 100 && !connected; i += 1) {
    connected = ok(await call("GET", "/status")).connected === true;
    if (!connected) await sleep(100);
  }
  assert.ok(connected, "the part did not sign in again");
});
