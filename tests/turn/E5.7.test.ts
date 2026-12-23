// Turn test of E5.7: Keel writes each headless its own permission settings
// at spin up. In the first flow the entry of every role in machine is on,
// and its text is a JSON object with the lists permissions.allow and
// permissions.deny, from the permissions of the role: no push by git for
// any role, no commit but the builder's, and no file changed by the
// observer. With the entry on and no {settings} in KEEL_HEADLESS, the part
// refuses with its text, after the refusals of E5.2. A role with no entry in
// machine of the flow in force is refused, and the refusal names the role
// (the ruling of B42: fail closed). A settings file written and handed to a
// living headless is left to live judging.
// Hot fix of 12-23 (the Malbolge live test, faults C5, C4, R9): every role
// runs the calls to Keel and the Arch reader as its handler writes them, on
// the variables of its environment, which the headless of the owner refuses
// in any command it cannot check unless the shell is let run whole. So the
// text lets the shell run, and for every role but the judge only inside the
// sandbox of that headless, which keeps every write of the shell inside the
// folder of the build, and out of it for each role that changes no file of
// the build. The judge runs the build live on its host, by ssh, which the
// sandbox cannot reach: its shell runs outside it, held by its deny list and
// its Edit rule. No rule of allow is undone by a rule of deny: a deny wins,
// so the audit and the judge, which write their log file in a standalone
// build, are denied no Edit and no Write; an Edit rule covers every tool
// that edits a file, Write too.
import { strict as assert } from "node:assert";
import {
  type ChildProcess,
  execFileSync,
  spawn,
  spawnSync,
} from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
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
});

type Entry = { on: boolean; settings: string };
type Text = { permissions: { allow: string[]; deny: string[] } };

test("E5.7: in the first flow the entry of every role is on, a JSON object with permissions.allow and permissions.deny", async () => {
  const flow = (
    ok(await call("GET", "/settings")).flows as {
      name: string;
      levels: { name: string; handler: string | null }[];
      machine: Record<string, Entry>;
    }[]
  ).find(({ name }) => name === "typical");
  assert.ok(flow);
  const roles = flow.levels.filter(({ handler }) => handler !== null);
  assert.ok(roles.length > 0);
  for (const { name } of roles) {
    const entry: Entry | undefined = flow.machine[name];
    assert.ok(entry, `no machine entry for ${name}`);
    assert.equal(entry.on, true, name);
    const text = JSON.parse(entry.settings) as Text;
    assert.ok(Array.isArray(text.permissions.allow), name);
    assert.ok(Array.isArray(text.permissions.deny), name);
    assert.ok(
      text.permissions.deny.some((rule) =>
        /^Bash\(git( push)?:\*\)$/.test(rule),
      ),
      `${name} is not refused the push by git`,
    );
    if (name !== "builder") {
      assert.ok(
        !text.permissions.allow.some((rule) => /git commit/.test(rule)),
        `${name} is given a commit`,
      );
    }
  }
  const observer = JSON.parse(flow.machine.observer.settings) as Text;
  assert.ok(
    !observer.permissions.allow.some((rule) => /^(Edit|Write)/.test(rule)),
  );
});

test("E5.7: with the entry on and no {settings} in KEEL_HEADLESS, the part refuses", async () => {
  assert.deepEqual(
    await call("POST", "/worker/start", {
      role: "judge",
      handler: "judge",
      hydration: "h",
    }),
    {
      status: 502,
      body: {
        error:
          "Put {settings} in KEEL_HEADLESS, or turn the machine settings of judge off.",
      },
    },
  );
  assert.deepEqual(
    await call("POST", "/worker/start", {
      role: "judge",
      handler: "no-such-handler",
      hydration: "h",
    }),
    {
      status: 502,
      body: { error: "No handler document named no-such-handler." },
    },
  );
});

test("E5.7: a role with no entry in machine of the flow in force is refused, naming the role", async () => {
  type Flow = { name: string; machine: Record<string, Entry> };
  const typical = (ok(await call("GET", "/settings")).flows as Flow[]).find(
    ({ name }) => name === "typical",
  );
  assert.ok(typical);
  const machine = { ...typical.machine };
  delete machine.judge;
  ok(
    await call("POST", "/settings/flow", {
      ...typical,
      name: "no-judge-entry",
      machine,
    }),
  );
  ok(await call("POST", "/settings/use", { name: "no-judge-entry" }));
  try {
    assert.deepEqual(
      await call("POST", "/worker/start", {
        role: "judge",
        handler: "judge",
        hydration: "h",
      }),
      {
        status: 502,
        body: {
          error:
            "The role judge has no machine settings. Give it its entry in the settings of Keel, on or off.",
        },
      },
    );
  } finally {
    ok(await call("POST", "/settings/use", { name: "typical" }));
  }
});

type Sandboxed = Text & {
  sandbox?: {
    enabled?: boolean;
    autoAllowBashIfSandboxed?: boolean;
    allowUnsandboxedCommands?: boolean;
    network?: { allowedDomains?: string[] };
    filesystem?: { allowWrite?: string[]; denyWrite?: string[] };
  };
  env?: Record<string, string>;
};

async function typicalTexts(): Promise<Record<string, Sandboxed>> {
  const flow = (
    ok(await call("GET", "/settings")).flows as {
      name: string;
      levels: { name: string; handler: string | null }[];
      machine: Record<string, Entry>;
    }[]
  ).find(({ name }) => name === "typical");
  assert.ok(flow);
  return Object.fromEntries(
    flow.levels
      .filter(({ handler }) => handler !== null)
      .map(({ name }) => [
        name,
        JSON.parse(flow.machine[name].settings) as Sandboxed,
      ]),
  );
}

test("E5.7: every role may run its shell; every role but the judge runs it inside the sandbox of the headless, and only the builder writes in the build", async () => {
  const texts = await typicalTexts();
  assert.ok(Object.keys(texts).length > 0);
  for (const [role, text] of Object.entries(texts)) {
    assert.ok(text.permissions.allow.includes("Bash"), `${role}: no shell`);
    if (role === "judge") {
      assert.notEqual(text.sandbox?.enabled, true, "the judge cannot ssh");
      continue;
    }
    assert.equal(text.sandbox?.enabled, true, `${role}: no sandbox`);
    assert.equal(text.sandbox?.autoAllowBashIfSandboxed, true, role);
    assert.equal(text.sandbox?.allowUnsandboxedCommands, false, role);
    // The network is let out as it was before the sandbox: the calls to
    // Keel and Arch, and what a build fetches.
    assert.deepEqual(text.sandbox?.network?.allowedDomains, ["*"], role);
    // The Arch reader is Node: its fetch goes by the proxy of the sandbox
    // only where it is told to.
    assert.equal(text.env?.NODE_USE_ENV_PROXY, "1", role);
    const fenced = text.sandbox?.filesystem?.denyWrite ?? [];
    if (role === "builder") {
      assert.ok(!fenced.includes("{repo}"), "the builder cannot build");
    } else {
      assert.ok(fenced.includes("{repo}"), `${role} can write in the build`);
    }
  }
});

test("E5.7: no rule of allow is undone by a rule of deny, and the audit and the judge may edit their log file and no other", async () => {
  const texts = await typicalTexts();
  const tool = (rule: string): string => /^[A-Za-z]+/.exec(rule)?.[0] ?? "";
  for (const [role, text] of Object.entries(texts)) {
    for (const rule of text.permissions.allow) {
      assert.ok(
        !text.permissions.deny.includes(rule) &&
          !text.permissions.deny.includes(tool(rule)),
        `${role}: the allow ${rule} is undone by a deny`,
      );
    }
  }
  const log = "Edit(/{repo}/log/verdicts-and-provenance.md)";
  for (const role of ["audit", "judge"]) {
    const { allow } = texts[role].permissions;
    assert.deepEqual(
      allow.filter((rule) => ["Edit", "Write"].includes(tool(rule))),
      [log],
      `${role} may edit another file, or not its log file`,
    );
  }
});
