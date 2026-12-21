// Turn test of E4.6: GET /keel/api/wait. It is held open until the first
// list of the account holds a saying to the worker name or the role of the
// caller, then answers all that match, oldest first, and takes them out; it
// answers at once when one is there; a saying is taken once; a call that
// ends before it is answered takes nothing; the page waits the same way with
// the sign-in of the user, for the sayings to person. A worker name is left
// to live judging: here the caller of a role is a person put under the
// account at that level, and no headless is started.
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

async function tokenOf(name: string, password: string): Promise<string> {
  const answer = ok(
    await call("POST", "/login", undefined, { name, password }),
  );
  return answer.token as string;
}

let olive = "";
let otto = "";

before(async () => {
  account("olive", "olive-password-of-E4.6");
  account("otto", "otto-password-of-E4.6");
  await start();
  olive = await tokenOf("olive", "olive-password-of-E4.6");
  ok(
    await call("POST", "/settings/signin", olive, {
      name: "otto",
      kind: "person",
      level: "builder",
    }),
  );
  otto = await tokenOf("otto", "otto-password-of-E4.6");
});

after(async () => {
  await stop();
  rmSync(scratch, { recursive: true, force: true });
});

const say = (to: string, text: string): Promise<Answer> =>
  call("POST", "/say", olive, { kind: "nudge", to, text });
const texts = (answer: Answer): unknown[] =>
  (ok(answer).sayings as { text: string }[]).map(({ text }) => text);

test("E4.6: wait answers at once what is there for the role, oldest first, and takes it once", async () => {
  ok(await say("builder", "one"));
  ok(await say("orch", "not the builder's"));
  ok(await say("builder", "two"));
  assert.deepEqual(texts(await call("GET", "/wait", otto)), ["one", "two"]);
  assert.equal(ok(await call("GET", "/status", olive)).waiting, 1);
});

test("E4.6: wait is held until somebody says something", async () => {
  const held = call("GET", "/wait", otto);
  await sleep(300);
  ok(await say("builder", "three"));
  assert.deepEqual(texts(await held), ["three"]);
});

test("E4.6: the page waits with the sign-in of the user for the sayings to person", async () => {
  const held = call("GET", "/wait", olive);
  await sleep(300);
  ok(await say("person", "to the person"));
  assert.deepEqual(texts(await held), ["to the person"]);
});

test("E4.6: a wait that ends before it is answered takes nothing", async () => {
  const abort = new AbortController();
  const gone = call("GET", "/wait", otto, undefined, abort.signal).catch(
    () => null,
  );
  await sleep(300);
  abort.abort();
  await gone;
  await sleep(300);
  ok(await say("builder", "four"));
  assert.deepEqual(texts(await call("GET", "/wait", otto)), ["four"]);
});
