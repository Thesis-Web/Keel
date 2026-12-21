// Section test of section 5 (E5.1 to E5.8): the part of Keel on the machine
// of the user. It runs the web app with `npm start` and the part with
// `npm run local`, with the nine settings in its environment, a creds file,
// a folder of handler documents and a git repo of a build with a remote of
// its own, all in a folder of this test; it orders the part through the API,
// as the owner of the account, and reads what the part writes. It imports no
// module of app/, local/ or mcp/.
// No headless is started here, and the test stands in for none (E0.3): the
// command in KEEL_HEADLESS has the form a user gives (A1) and names a
// program that is on no machine, and every order that would run it is one
// the part refuses first. What only a headless shows is left to live
// judging: the worker <role>-<count>, its folder and its prompt and settings
// files, its environment, its process group and its unit under systemd (E5.2,
// E5.3, E5.7), list naming it alive and forgetting it dead, tokens noted on
// it (E5.4), kill and killall ending it (E5.5), and begin starting the first
// orch with the creds in its hydration (E5.6).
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
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { after, before, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";

const root = resolve(__dirname, "../../..");
const scratch = mkdtempSync(join(tmpdir(), "keel-section-5-"));
const folder = (name: string): string => {
  const path = join(scratch, name);
  mkdirSync(path, { recursive: true });
  return path;
};
const data = folder("data");
const home = folder("home");
const state = folder("home/.local/state");
const runtime = folder("runtime");
const handlers = folder("handlers");
const repo = folder("build-of-section-5");
const remote = folder("remote.git");

type Body = Record<string, unknown>;
type Answer = { status: number; body: Body };

const user = "pia";
const password = randomBytes(12).toString("hex");
const passFile = join(scratch, "pia.pass");
writeFileSync(passFile, `${password}\n`, { mode: 0o600 });

const roles = ["orch", "builder", "audit", "judge", "observer"];
// The handler documents of this Keel setup: an agent the user added, and no
// orch, so that begin is refused at the start of the first orch, after it
// has made the copies, and no headless is started.
const documents = ["builder", "audit", "judge", "observer", "scribe"];
for (const name of documents) {
  writeFileSync(
    join(handlers, `${name}.md`),
    `# ${name}\n\nThe handler of the ${name}.\n`,
  );
}
const handlersBefore = (): Record<string, string> =>
  Object.fromEntries(
    readdirSync(handlers).map((name) => [
      name,
      readFileSync(join(handlers, name), "utf8"),
    ]),
  );

// The creds file. Its arch is an address on this machine where nothing
// listens: a port found free and closed again (written in before).
const creds = join(scratch, "creds.json");

const git = (cwd: string, ...args: string[]): string =>
  execFileSync("git", args, { cwd, encoding: "utf8" }).trim();

// The repo of the build: one commit, on its remote's branch main.
git(remote, "init", "--bare", "-q");
git(repo, "init", "-q", "-b", "main");
git(repo, "config", "user.name", "the user of section 5");
git(repo, "config", "user.email", "section-5@keel.invalid");
writeFileSync(join(repo, "README.md"), "The build of section 5.\n");
git(repo, "add", "README.md");
git(repo, "commit", "-q", "-m", "The first commit of the build");
git(repo, "push", "-q", remote, "HEAD:refs/heads/main");

const headless = `keel-section-test-starts-no-headless -p "Read the file {prompt} and do what it says." --model {model}`;

type App = { child: ChildProcess; url: string };
let app: App;
let port = 0;
let token = "";

function freePort(): Promise<number> {
  return new Promise((done) => {
    const probe = createServer().listen(0, "127.0.0.1", () => {
      const { port: free } = probe.address() as { port: number };
      probe.close(() => done(free));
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

async function startApp(): Promise<App> {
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
  });
  let log = "";
  let ended = false;
  child.stdout.on("data", (chunk: Buffer) => (log += chunk.toString()));
  child.stderr.on("data", (chunk: Buffer) => (log += chunk.toString()));
  child.on("exit", () => (ended = true));
  const url = `http://127.0.0.1:${port}/keel`;
  for (let i = 0; i < 300; i += 1) {
    if (ended) throw new Error(`npm start ended:\n${log}`);
    try {
      if ((await fetch(`${url}/api/version`)).status === 200)
        return { child, url };
    } catch {
      // not listening yet
    }
    await sleep(100);
  }
  process.kill(-(child.pid as number), "SIGTERM");
  throw new Error(`npm start did not answer:\n${log}`);
}

async function call(
  method: "GET" | "POST",
  path: string,
  body?: unknown,
): Promise<Answer> {
  const headers: Record<string, string> = { authorization: `Bearer ${token}` };
  if (body !== undefined) headers["content-type"] = "application/json";
  const answer = await fetch(`${app.url}/api${path}`, {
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
  const answer = await fetch(`${app.url}/api/login`, {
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
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    HOME: home,
    XDG_STATE_HOME: state,
    XDG_RUNTIME_DIR: runtime,
    KEEL_URL: app.url,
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
  assert.ok(
    `${run.stdout}${run.stderr}`.includes(says),
    `${run.stdout}${run.stderr}`,
  );
}

type Part = { child: ChildProcess; printed: () => string };

// `npm run local`, once it says it is connected.
async function startPart(
  more: Record<string, string | undefined> = {},
): Promise<Part> {
  const child = spawn("npm", ["run", "local"], {
    cwd: root,
    env: settings(more),
    detached: true,
  });
  let printed = "";
  child.stdout.on("data", (chunk: Buffer) => (printed += chunk.toString()));
  child.stderr.on("data", (chunk: Buffer) => (printed += chunk.toString()));
  const said = `Keel is connected as ${user}. Open ${app.url}/`;
  for (let i = 0; i < 300; i += 1) {
    if (printed.includes(said)) return { child, printed: () => printed };
    if (child.exitCode !== null) break;
    await sleep(100);
  }
  await stop(child);
  throw new Error(`npm run local did not say "${said}":\n${printed}`);
}

async function connected(): Promise<boolean> {
  for (let i = 0; i < 100; i += 1) {
    const status = await call("GET", "/status");
    if (status.status === 401) await signIn();
    else if (status.body.connected === true) return true;
    await sleep(100);
  }
  return false;
}

let part: Part;

before(async () => {
  const made = spawnSync(
    "npm",
    ["run", "account", "--", user, "--pass-file", passFile],
    {
      cwd: root,
      env: { ...process.env, KEEL_DATA: data },
      encoding: "utf8",
    },
  );
  assert.equal(made.status, 0, `${made.stdout}${made.stderr}`);
  app = await startApp();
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
});

after(async () => {
  if (part) await stop(part.child);
  if (app) await stop(app.child);
  rmSync(scratch, { recursive: true, force: true });
});

test("section 5: npm run local refuses to start without its sign-in, its creds file or its headless command", () => {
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
  refusedToStart({ KEEL_HEADLESS: "claude -p --model {model}" }, headlessText);

  const open = join(scratch, "open-creds.json");
  writeFileSync(open, readFileSync(creds));
  chmodSync(open, 0o644);
  refusedToStart(
    { KEEL_CREDS: open },
    `${open} is not a creds file that only you can read.`,
  );
  const notCreds = join(scratch, "not-creds.json");
  writeFileSync(notCreds, "this is not JSON", { mode: 0o600 });
  refusedToStart(
    { KEEL_CREDS: notCreds },
    `${notCreds} is not a creds file that only you can read.`,
  );

  const wrong = join(scratch, "wrong.pass");
  writeFileSync(wrong, "not-the-password\n", { mode: 0o600 });
  refusedToStart(
    { KEEL_PASS_FILE: wrong },
    "Check the user name and the password.",
  );
});

test("section 5: npm run local signs in, opens the stream and says so, and starts no headless", async () => {
  part = await startPart();
  assert.ok(await connected(), "the machine is not connected");
  assert.deepEqual(ok(await call("GET", "/workers")), { workers: [] });
});

test("section 5: when the stream ends the part opens it again, signing in again where its token is refused", async () => {
  // A stream of the same account ends the part's; the part opens its own
  // again, which ends this one.
  const abort = new AbortController();
  const mine = await fetch(`${app.url}/api/local/stream`, {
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
  const again = await Promise.race([
    ended,
    sleep(15000, false, { ref: false }),
  ]);
  abort.abort();
  assert.ok(again, "the part did not open its stream again");
  assert.ok(await connected());

  // The web app holds tokens in memory: started again, it refuses the part's.
  await stop(app.child);
  app = await startApp();
  await signIn();
  assert.ok(await connected(), "the part did not sign in again");
});

test("section 5: the part refuses a role or a handler not named in small letters, digits and hyphens, and a handler it does not have", async () => {
  const named =
    "A role and a handler are named in small letters, digits and hyphens.";
  for (const [role, handler] of [
    ["builder", "Builder"],
    ["builder", "builder.md"],
    ["builder", "build er"],
    ["builder", "../builder"],
  ]) {
    assert.deepEqual(
      await call("POST", "/worker/start", {
        role,
        handler,
        hydration: "section 5",
      }),
      { status: 502, body: { error: named } },
    );
  }
  assert.deepEqual(
    await call("POST", "/worker/start", {
      role: "builder",
      handler: "nope",
      hydration: "section 5",
    }),
    { status: 502, body: { error: "No handler document named nope." } },
  );
  assert.deepEqual(ok(await call("GET", "/workers")), { workers: [] });
});

test("section 5: with the machine settings of a role on, the part asks for {settings} in KEEL_HEADLESS", async () => {
  const flow = (ok(await call("GET", "/settings")).flows as Body[]).find(
    ({ name }) => name === "typical",
  ) as { machine: Record<string, { on: boolean; settings: string }> };
  for (const role of roles) {
    const entry = flow.machine[role];
    assert.ok(entry, `the flow typical has no machine entry for ${role}`);
    assert.equal(entry.on, true, role);
    const text = JSON.parse(entry.settings) as {
      permissions: { allow: unknown; deny: unknown };
    };
    assert.ok(Array.isArray(text.permissions.allow), role);
    assert.ok(Array.isArray(text.permissions.deny), role);
  }
  for (const [role, entry] of Object.entries(flow.machine)) {
    assert.equal(entry.on, true, role);
  }
  assert.deepEqual(
    await call("POST", "/worker/start", {
      role: "builder",
      handler: "builder",
      hydration: "section 5",
    }),
    {
      status: 502,
      body: {
        error:
          "Put {settings} in KEEL_HEADLESS, or turn the machine settings of builder off.",
      },
    },
  );
  assert.deepEqual(ok(await call("GET", "/workers")), { workers: [] });
});

test("section 5: kill of a worker that is not alive is refused, and killall kills none", async () => {
  assert.deepEqual(
    await call("POST", "/worker/kill", { worker: "builder-1" }),
    {
      status: 502,
      body: { error: "No living worker named builder-1." },
    },
  );
  assert.deepEqual(ok(await call("POST", "/build/stop", { now: true })), {
    killed: [],
  });
});

test("section 5: begin makes the copies of the handlers of this build, open to this user only, and writes over earlier ones", async () => {
  const before = handlersBefore();
  const first = await call("POST", "/build/start", {});
  assert.deepEqual(first, {
    status: 502,
    body: { error: "No handler document named orch." },
  });

  // The folder of copies: under the state folder of the user, named after
  // the folder repo, holding every document of KEEL_HANDLERS.
  const found: string[] = [];
  const walk = (at: string): void => {
    for (const entry of readdirSync(at, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const path = join(at, entry.name);
      if (documents.every((name) => readdirSync(path).includes(`${name}.md`)))
        found.push(path);
      walk(path);
    }
  };
  walk(state);
  assert.equal(found.length, 1, `copies found: ${found.join(", ")}`);
  const copies = found[0];
  assert.ok(
    copies.includes(basename(repo)),
    `${copies} is not named after ${basename(repo)}`,
  );
  assert.equal(statSync(copies).mode & 0o077, 0, `${copies} is open to others`);
  assert.notEqual(
    spawnSync("git", ["rev-parse", "--git-dir"], { cwd: copies }).status,
    0,
    `${copies} is inside a git repo`,
  );
  for (const [name, text] of Object.entries(before)) {
    assert.equal(readFileSync(join(copies, name), "utf8"), text, name);
  }
  assert.deepEqual(
    handlersBefore(),
    before,
    "the folder of KEEL_HANDLERS was written",
  );

  // An earlier build of the same repo is written over.
  writeFileSync(
    join(handlers, "judge.md"),
    "# judge\n\nThe handler of the judge, changed.\n",
  );
  const second = await call("POST", "/build/start", {});
  assert.equal(second.status, 502);
  assert.equal(
    readFileSync(join(copies, "judge.md"), "utf8"),
    "# judge\n\nThe handler of the judge, changed.\n",
  );
  assert.deepEqual(ok(await call("GET", "/workers")), { workers: [] });
});

test("section 5: push runs git push in the repo of the creds file, and answers whether git accepted it", async () => {
  ok(await call("POST", "/settings/git", { remote, branch: "main" }));
  writeFileSync(join(repo, "work.txt"), "the work of a block\n");
  git(repo, "add", "work.txt");
  git(repo, "commit", "-q", "-m", "A block of work");
  const work = git(repo, "rev-parse", "HEAD");
  const pushed = ok(await call("POST", "/git/push", { commit: work }));
  assert.equal(pushed.accepted, true);
  assert.equal(typeof pushed.output, "string");
  assert.equal(git(remote, "rev-parse", "refs/heads/main"), work);
  assert.deepEqual(ok(await call("GET", `/git/pushed?commit=${work}`)), pushed);

  // A commit that is not on top of the branch is not accepted.
  const first = git(repo, "rev-list", "--max-parents=0", "HEAD");
  git(repo, "checkout", "-q", first);
  writeFileSync(join(repo, "aside.txt"), "aside\n");
  git(repo, "add", "aside.txt");
  git(repo, "commit", "-q", "-m", "Aside");
  const aside = git(repo, "rev-parse", "HEAD");
  git(repo, "checkout", "-q", "main");
  const refused = ok(await call("POST", "/git/push", { commit: aside }));
  assert.equal(refused.accepted, false);
  assert.equal(git(remote, "rev-parse", "refs/heads/main"), work);
});

test("section 5: pin without KEEL_PIN is refused with its text", async () => {
  const work = git(repo, "rev-parse", "HEAD");
  const answer = await call("POST", "/git/pin", { commit: work });
  assert.ok(
    JSON.stringify(answer.body).includes(
      "Set KEEL_PIN to the command that pushes the pin.",
    ),
    JSON.stringify(answer),
  );
});

test("section 5: sheet writes the turn check list into log/turns/, commits that one file, and pushes it only where the remote has the commit it is on", async () => {
  // Something else staged in the repo stays staged and out of the commit.
  writeFileSync(join(repo, "staged.txt"), "staged by the builder\n");
  git(repo, "add", "staged.txt");
  const base = git(repo, "rev-parse", "HEAD");

  const sheet = ok(await call("POST", "/sheet/new", { block: "E5.8" }));
  const turn = sheet.turn as number;
  const committed = ok(await call("POST", "/sheet/commit", { turn }));
  assert.match(committed.commit as string, /^([0-9a-f]{40}|[0-9a-f]{64})$/);
  assert.equal(committed.pushed, true);
  const commit = committed.commit as string;
  assert.equal(git(repo, "rev-parse", "HEAD"), commit);
  assert.equal(git(repo, "rev-parse", `${commit}^`), base);
  assert.equal(
    git(repo, "log", "-1", "--format=%s", commit),
    `Turn ${turn} check list`,
  );
  assert.equal(
    git(repo, "diff-tree", "--no-commit-id", "-r", "--name-only", commit),
    `log/turns/turn-${turn}.md`,
  );
  assert.equal(git(remote, "rev-parse", "refs/heads/main"), commit);
  assert.equal(git(repo, "diff", "--cached", "--name-only"), "staged.txt");

  const written = readFileSync(
    join(repo, `log/turns/turn-${turn}.md`),
    "utf8",
  ).split("\n");
  for (const { role, task } of sheet.tasks as {
    role: string;
    task: string;
  }[]) {
    assert.ok(
      written.some((line) => line.includes(role) && line.includes(task)),
      `no line for ${role}: ${task}`,
    );
  }

  // A commit of work the remote does not have: the sheet waits on the machine.
  git(repo, "commit", "-q", "-m", "Work the audit has not pushed");
  const unpushed = git(repo, "rev-parse", "HEAD");
  const next = ok(await call("POST", "/sheet/new", { block: "E5.8 again" }));
  const waiting = ok(await call("POST", "/sheet/commit", { turn: next.turn }));
  assert.equal(waiting.pushed, false);
  assert.equal(
    git(repo, "rev-parse", `${waiting.commit as string}^`),
    unpushed,
  );
  assert.equal(git(remote, "rev-parse", "refs/heads/main"), commit);
});

test("section 5: pin and pinback run KEEL_PIN and KEEL_PIN_BACK in the repo, with the creds of live-host in their environment", async () => {
  await stop(part.child);
  const host = "section-5.invalid";
  ok(
    await call("POST", "/settings/thing", {
      name: "live-host",
      creds: `DEPLOY_HOST=${host}\nDEPLOY_USER=section-5`,
    }),
  );
  part = await startPart({
    KEEL_PIN: `printf 'pin %s %s %s\\n' {commit} "$DEPLOY_HOST" "$PWD"`,
    KEEL_PIN_BACK: `printf 'back %s %s\\n' "$DEPLOY_HOST" "$PWD"`,
  });
  assert.ok(await connected());
  const commit = git(repo, "rev-parse", "HEAD");
  const pinned = ok(await call("POST", "/git/pin", { commit }));
  assert.equal(pinned.ok, true);
  assert.equal(
    (pinned.output as string).trim(),
    `pin ${commit} ${host} ${repo}`,
  );
  const back = ok(await call("POST", "/git/pin-back", {}));
  assert.equal(back.ok, true);
  assert.equal((back.output as string).trim(), `back ${host} ${repo}`);
});

test("section 5: with KEEL_SYSTEMD=yes where systemd does not answer, the part refuses to start a headless", async () => {
  const probe = spawnSync("systemctl", ["--user", "show-environment"]);
  if (probe.status === 0) {
    // systemd answers on this machine: what yes does here is judged live.
    return;
  }
  await stop(part.child);
  part = await startPart({
    KEEL_SYSTEMD: "yes",
    KEEL_HEADLESS: `${headless} --settings {settings}`,
  });
  assert.ok(await connected());
  assert.deepEqual(
    await call("POST", "/worker/start", {
      role: "builder",
      handler: "builder",
      hydration: "section 5",
    }),
    {
      status: 502,
      body: {
        error:
          "KEEL_SYSTEMD is yes and systemd does not answer on this machine.",
      },
    },
  );
  assert.deepEqual(ok(await call("GET", "/workers")), { workers: [] });
});
