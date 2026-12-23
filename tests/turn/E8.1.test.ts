// Turn test of E8.1: the gates of a block of this build. What of them the
// repo and the web app hold is checked here, each through the route or the
// file the line names: on every call to Keel the sign-in is checked and the
// level is enforced; at the push git runs the CI and the CD by its runner,
// the workflow on GitHub, in the repository Thesis-Web/Keel; every section
// but section 1 has its section test; and on a turn check list each tick is
// on the own task of the one that ticked it, and the observer reads every
// tick. The gates the workers hold in a turn (the tests of a block first and
// unchanged, the audit before the push, the judge before the pin and before
// the verdict, the audit closing after the judge, the pass before the next
// block) are judged live (E0.3). The levels are reached by persons put under
// the account at those levels: no headless is started here.
import { strict as assert } from "node:assert";
import {
  type ChildProcess,
  execFileSync,
  spawn,
  spawnSync,
} from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { after, before, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";

const root = resolve(__dirname, "../../..");
const scratch = mkdtempSync(join(tmpdir(), "keel-turn-"));
const data = join(scratch, "data");

type Body = Record<string, unknown>;
type Answer = { status: number; body: Body };
type Sheet = {
  turn: number;
  block: string;
  tasks: {
    role: string;
    task: string;
    ticked: string | null;
    by: string | null;
  }[];
};

const git = (...args: string[]): string =>
  execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();

// `npm run account` (E3.2), in the data folder of this test.
function account(name: string, password: string): void {
  const file = join(scratch, `${name}.pass`);
  writeFileSync(file, `${password}\n`, { mode: 0o600 });
  const run = spawnSync(
    "npm",
    ["run", "account", "--", name, "--pass-file", file],
    { cwd: root, env: { ...process.env, KEEL_DATA: data }, encoding: "utf8" },
  );
  assert.equal(run.status, 0, `${run.stdout}${run.stderr}`);
}

let app: ChildProcess | undefined;
let url = "";

// `npm start` with KEEL_DATA, ready once /keel/api/version answers.
async function start(): Promise<void> {
  const port = await new Promise<number>((done) => {
    const probe = createServer().listen(0, "127.0.0.1", () => {
      const { port: free } = probe.address() as { port: number };
      probe.close(() => done(free));
    });
  });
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
  url = `http://127.0.0.1:${port}/keel/api`;
  for (let i = 0; i < 300 && child.exitCode === null; i += 1) {
    try {
      if ((await fetch(`${url}/version`)).status === 200) return;
    } catch {
      // not listening yet
    }
    await sleep(100);
  }
  throw new Error("npm start did not answer");
}

function stop(): Promise<void> {
  const child = app;
  app = undefined;
  return new Promise((done) => {
    if (!child || child.exitCode !== null || child.signalCode !== null) {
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
  token?: string,
  body?: unknown,
): Promise<Answer> {
  const headers: Record<string, string> = {};
  if (token !== undefined) headers.authorization = `Bearer ${token}`;
  if (body !== undefined) headers["content-type"] = "application/json";
  const answer = await fetch(`${url}${path}`, {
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

function refused(answer: Answer, status: number, error: string): void {
  assert.deepEqual(answer, { status, body: { error } });
}

// The person of the account, and three persons put under it, each at the
// level of a role.
const people = ["olive", "otto", "ada", "oswin"];
const levels: Record<string, string> = {
  otto: "builder",
  ada: "audit",
  oswin: "observer",
};
const tokens: Record<string, string> = {};

before(async () => {
  for (const name of people) account(name, `${name}-password-of-E8.1`);
  await start();
  const signIn = async (name: string): Promise<void> => {
    const answer = ok(
      await call("POST", "/login", undefined, {
        name,
        password: `${name}-password-of-E8.1`,
      }),
    );
    tokens[name] = answer.token as string;
  };
  await signIn("olive");
  for (const [name, level] of Object.entries(levels)) {
    ok(
      await call("POST", "/settings/signin", tokens.olive, {
        name,
        kind: "person",
        level,
      }),
    );
    await signIn(name);
  }
});

after(async () => {
  await stop();
  rmSync(scratch, { recursive: true, force: true });
});

test("E8.1: on every call to Keel the sign-in is checked, and the level is enforced there", async () => {
  // The same call: with no sign-in, with a sign-in Keel did not give, with
  // one whose level does not have the door, and with one that has it.
  const block = { block: "E8.1" };
  refused(await call("POST", "/sheet/new", undefined, block), 401, "Sign in.");
  refused(
    await call("POST", "/sheet/new", "not-a-token-of-keel", block),
    401,
    "Sign in.",
  );
  refused(
    await call("POST", "/sheet/new", tokens.otto, block),
    403,
    "Your level may not do this.",
  );
  assert.equal(
    ok(await call("POST", "/sheet/new", tokens.olive, block)).turn,
    1,
  );
});

test("E8.1: at the push git runs the CI and the CD, by its runner, the workflow on GitHub in the repository Thesis-Web/Keel", () => {
  const ci = readFileSync(join(root, ".github/workflows/ci.yml"), "utf8");
  assert.match(ci, /^on:\n {2}push:\n {4}branches: \[main\]\n/m);
  assert.match(ci, /^ {4}runs-on: ubuntu-latest$/m);
  assert.match(ci, /(^|[\s;&|(])npm run ci($|[\s;&|)])/m);
  assert.match(ci, /(^|[\s;&|(=])deploy\/ship\.sh release($|[\s;&|)])/m);
  assert.match(
    git("remote", "get-url", "origin"),
    /[/:]Thesis-Web\/Keel(\.git)?$/,
  );
});

test("E8.1: every section has its section test but section 1, which is outside that gate", () => {
  assert.deepEqual(
    git("ls-files", "--", "tests/section/")
      .split("\n")
      .filter((line) => line !== ""),
    ["2", "3", "4", "5", "6", "7", "8"].map(
      (n) => `tests/section/${n}.test.ts`,
    ),
  );
});

test("E8.1: on a turn check list each tick is on the own task of the one that ticked it, and the observer reads every tick", async () => {
  const sheet = ok(
    await call("POST", "/sheet/new", tokens.olive, { block: "E8.1 ticks" }),
  ) as unknown as Sheet;
  const mine = (role: string): string => {
    const task = sheet.tasks.find((one) => one.role === role);
    assert.ok(task, `the sheet has no task of the ${role}`);
    return task.task;
  };
  // Each ticks its own task, and is refused the task of the other.
  ok(await call("POST", "/sheet/tick", tokens.otto, { task: mine("builder") }));
  ok(await call("POST", "/sheet/tick", tokens.ada, { task: mine("audit") }));
  refused(
    await call("POST", "/sheet/tick", tokens.otto, { task: mine("audit") }),
    403,
    "That task is not of your role.",
  );
  refused(
    await call("POST", "/sheet/tick", tokens.ada, { task: mine("builder") }),
    403,
    "That task is not of your role.",
  );
  // The observer reads the whole sheet: every task, and every tick with the
  // one that made it.
  const read = ok(
    await call("GET", "/sheet", tokens.oswin),
  ) as unknown as Sheet;
  assert.equal(read.turn, sheet.turn);
  assert.equal(read.tasks.length, sheet.tasks.length);
  const ticks = read.tasks.filter((one) => one.ticked !== null);
  assert.deepEqual(
    ticks.map(({ role, task }) => ({ role, task })),
    [
      { role: "builder", task: mine("builder") },
      { role: "audit", task: mine("audit") },
    ],
  );
  for (const { ticked, by } of ticks) {
    assert.match(ticked ?? "", /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/);
    assert.equal(typeof by, "string");
  }
});
