// Turn test of E5.8: the part carries out the doors of the git in the folder
// repo of the creds file. push runs git push of the commit to the branch of
// the remote and answers whether git accepted it and what it printed; pin
// and pinback run KEEL_PIN and KEEL_PIN_BACK with the creds of live-host in
// their environment, and pin without KEEL_PIN is refused with its text; sheet
// writes log/turns/turn-<n>.md, commits that one file and nothing else that
// is changed or staged, with the message "Turn <n> check list", and pushes it
// only where the branch of the remote is the commit it was committed on.
// Where log/turns/turn-<n>.md is already there, as it is when the count of
// turns starts at 1 again after Keel restarts, sheet writes
// log/turns/turn-<n>-<k>.md with the lowest k from 2 that is not there, so
// that no committed check list is written over.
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
  ok(await call("POST", "/settings/git", { remote, branch: "main" }));
});

test("E5.8: push runs git push, and answers whether git accepted it", async () => {
  writeFileSync(join(repo, "work.txt"), "work\n");
  git(repo, "add", "work.txt");
  git(repo, "commit", "-q", "-m", "Work");
  const work = git(repo, "rev-parse", "HEAD");
  const pushed = ok(await call("POST", "/git/push", { commit: work }));
  assert.equal(pushed.accepted, true);
  assert.equal(typeof pushed.output, "string");
  assert.equal(git(remote, "rev-parse", "refs/heads/main"), work);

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

test("E5.8: pin without KEEL_PIN is refused with its text", async () => {
  const answer = await call("POST", "/git/pin", {
    commit: git(repo, "rev-parse", "HEAD"),
  });
  assert.ok(
    JSON.stringify(answer.body).includes(
      "Set KEEL_PIN to the command that pushes the pin.",
    ),
    JSON.stringify(answer),
  );
});

test("E5.8: sheet commits log/turns/turn-<n>.md alone, and pushes it only on the commit the remote has", async () => {
  writeFileSync(join(repo, "staged.txt"), "staged\n");
  git(repo, "add", "staged.txt");
  const base = git(repo, "rev-parse", "HEAD");
  const sheet = ok(await call("POST", "/sheet/new", { block: "E5.8" }));
  const turn = sheet.turn as number;
  const committed = ok(await call("POST", "/sheet/commit", { turn }));
  const commit = committed.commit as string;
  assert.equal(committed.pushed, true);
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
  const lines = readFileSync(
    join(repo, `log/turns/turn-${turn}.md`),
    "utf8",
  ).split("\n");
  for (const { role, task } of sheet.tasks as {
    role: string;
    task: string;
  }[]) {
    assert.ok(lines.some((line) => line.includes(role) && line.includes(task)));
  }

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

// Whether the part holds its stream with the web app, asked through status.
async function connected(): Promise<boolean> {
  for (let i = 0; i < 300; i += 1) {
    const status = await call("GET", "/status");
    if (status.status === 401) await signIn();
    else if (status.body.connected === true) return true;
    await sleep(100);
  }
  return false;
}

test("E5.8: where log/turns/turn-<n>.md is already there, sheet writes turn-<n>-<k>.md with the lowest k from 2 that is not there, and writes over no committed check list", async () => {
  // The count of turns starts at 1 again when Keel restarts: the web app is
  // started again, and the part opens its stream and signs in again.
  await stop(app);
  await startApp();
  await signIn();
  assert.ok(await connected(), "the part did not connect again");

  const first = "log/turns/turn-1.md";
  const before = readFileSync(join(repo, first), "utf8");
  const held = git(repo, "rev-parse", `HEAD:${first}`);

  const sheet = ok(await call("POST", "/sheet/new", { block: "E5.8 anew" }));
  assert.equal(sheet.turn, 1);
  for (const k of [2, 3]) {
    const file = `log/turns/turn-1-${k}.md`;
    const base = git(repo, "rev-parse", "HEAD");
    const committed = ok(await call("POST", "/sheet/commit", { turn: 1 }));
    const commit = committed.commit as string;
    assert.equal(git(repo, "rev-parse", "HEAD"), commit);
    assert.equal(git(repo, "rev-parse", `${commit}^`), base);
    assert.equal(
      git(repo, "log", "-1", "--format=%s", commit),
      "Turn 1 check list",
    );
    assert.equal(
      git(repo, "diff-tree", "--no-commit-id", "-r", "--name-only", commit),
      file,
    );
    const lines = readFileSync(join(repo, file), "utf8").split("\n");
    for (const { role, task } of sheet.tasks as {
      role: string;
      task: string;
    }[]) {
      assert.ok(
        lines.some((line) => line.includes(role) && line.includes(task)),
      );
    }
    // The check list committed before is as it was, on the machine and in
    // the commit.
    assert.equal(readFileSync(join(repo, first), "utf8"), before);
    assert.equal(git(repo, "rev-parse", `HEAD:${first}`), held);
  }
});

test("E5.8: pin and pinback run KEEL_PIN and KEEL_PIN_BACK in the repo, with the creds of live-host", async () => {
  ok(
    await call("POST", "/settings/thing", {
      name: "live-host",
      creds: "DEPLOY_HOST=e5-8.invalid",
    }),
  );
  await stop(part);
  await startPart({
    KEEL_PIN: `printf 'pin %s %s %s\\n' {commit} "$DEPLOY_HOST" "$PWD"`,
    KEEL_PIN_BACK: `printf 'back %s %s\\n' "$DEPLOY_HOST" "$PWD"`,
  });
  const commit = git(repo, "rev-parse", "HEAD");
  const pinned = ok(await call("POST", "/git/pin", { commit }));
  assert.equal(pinned.ok, true);
  assert.equal(
    (pinned.output as string).trim(),
    `pin ${commit} e5-8.invalid ${repo}`,
  );
  const back = ok(await call("POST", "/git/pin-back", {}));
  assert.equal(back.ok, true);
  assert.equal((back.output as string).trim(), `back e5-8.invalid ${repo}`);
});
