// Turn test of E4.5: say and said. say takes kind, to and text; from is the
// worker name of the caller or the word user, and no caller can give
// another; a nudge goes through to a role in the nudge list of the level, or
// to person where the list holds it; a flag where the level has the door
// flag; otherwise 403. It puts a Saying in both lists with the next n and the
// time. said, whose door is said, answers every saying above the n given,
// taken or not. A nudge to a living worker is left to live judging.
import { strict as assert } from "node:assert";
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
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

// `npm run account` (E3.2), in the data folder of this test.
function account(name: string, password: string, ...more: string[]): void {
  const file = join(scratch, `${name}.pass`);
  writeFileSync(file, `${password}\n`, { mode: 0o600 });
  const run = spawnSync(
    "npm",
    ["run", "account", "--", name, "--pass-file", file, ...more],
    { cwd: root, env: { ...process.env, KEEL_DATA: data }, encoding: "utf8" },
  );
  assert.equal(run.status, 0, `${run.stdout}${run.stderr}`);
}

let app: ChildProcess | undefined;
let url = "";
let log = "";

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
  });
  app = child;
  child.stdout.on("data", (chunk: Buffer) => (log += chunk.toString()));
  child.stderr.on("data", (chunk: Buffer) => (log += chunk.toString()));
  url = `http://127.0.0.1:${port}/keel/api`;
  for (let i = 0; i < 300 && child.exitCode === null; i += 1) {
    try {
      if ((await fetch(`${url}/version`)).status === 200) return;
    } catch {
      // not listening yet
    }
    await sleep(100);
  }
  throw new Error(`npm start did not answer:\n${log}`);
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
  signal?: AbortSignal,
): Promise<Answer> {
  const headers: Record<string, string> = {};
  if (token !== undefined) headers.authorization = `Bearer ${token}`;
  if (body !== undefined) headers["content-type"] = "application/json";
  const answer = await fetch(`${url}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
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

async function tokenOf(name: string, password: string): Promise<string> {
  const answer = ok(
    await call("POST", "/login", undefined, { name, password }),
  );
  return answer.token as string;
}

let olive = "";
let otto = "";

before(async () => {
  account("olive", "olive-password-of-E4.5");
  account("otto", "otto-password-of-E4.5");
  await start();
  olive = await tokenOf("olive", "olive-password-of-E4.5");
  ok(
    await call("POST", "/settings/signin", olive, {
      name: "otto",
      kind: "person",
      level: "builder",
    }),
  );
  otto = await tokenOf("otto", "otto-password-of-E4.5");
});

after(async () => {
  await stop();
  rmSync(scratch, { recursive: true, force: true });
});

test("E4.5: say refuses a body that lacks one of the three, and another kind", async () => {
  refused(
    await call("POST", "/say", olive, { kind: "flag", text: "x" }),
    400,
    "Send kind, to and text.",
  );
  refused(
    await call("POST", "/say", olive, { kind: "call", to: "orch", text: "x" }),
    400,
    "kind is flag or nudge.",
  );
});

test("E4.5: say puts a Saying with the next n, from the caller; said reads them above n, taken or not", async () => {
  assert.deepEqual(
    ok(
      await call("POST", "/say", olive, {
        kind: "nudge",
        to: "builder",
        text: "one",
        from: "orch-1",
      }),
    ),
    { n: 1 },
  );
  assert.deepEqual(
    ok(
      await call("POST", "/say", otto, {
        kind: "nudge",
        to: "orch",
        text: "two",
      }),
    ),
    { n: 2 },
  );
  assert.deepEqual(
    ok(
      await call("POST", "/say", otto, {
        kind: "flag",
        to: "judge",
        text: "three",
      }),
    ),
    { n: 3 },
  );
  const said = ok(await call("GET", "/said?after=0", olive)).sayings as Record<
    string,
    unknown
  >[];
  assert.deepEqual(
    said.map(({ n, kind, from, to, text }) => ({ n, kind, from, to, text })),
    [
      { n: 1, kind: "nudge", from: "user", to: "builder", text: "one" },
      { n: 2, kind: "nudge", from: "user", to: "orch", text: "two" },
      { n: 3, kind: "flag", from: "user", to: "judge", text: "three" },
    ],
  );
  for (const saying of said) {
    assert.match(saying.at as string, /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/);
  }
  assert.deepEqual(
    (
      ok(await call("GET", "/said?after=2", olive)).sayings as {
        n: number;
      }[]
    ).map(({ n }) => n),
    [3],
  );
});

test("E4.5: a nudge outside the nudge list of the level is refused, and said has the door said", async () => {
  refused(
    await call("POST", "/say", otto, {
      kind: "nudge",
      to: "judge",
      text: "x",
    }),
    403,
    "Your level may not say this to judge.",
  );
  refused(
    await call("POST", "/say", otto, {
      kind: "nudge",
      to: "person",
      text: "x",
    }),
    403,
    "Your level may not say this to person.",
  );
  ok(
    await call("POST", "/say", olive, {
      kind: "nudge",
      to: "person",
      text: "x",
    }),
  );
  refused(
    await call("GET", "/said?after=0", otto),
    403,
    "Your level may not do this.",
  );
});
