// Turn test of E4.1: the sign-in, and the stream the machine of the user
// holds open. login answers a token and the level, and 401 with its text on
// wrong creds and on cancelled ones; every route but version and login takes
// the token and checks it on every call; a level without the door of a route
// in the flow in force gets 403; a role whose permission on keel is no is
// refused at its login; logout ends a token; tokens are in memory only; the
// stream is for the level owner, text/event-stream, and a second one ends the
// first; each order is one event with one line of JSON holding ask, which
// counts up; every answer that is not 200 is { "error": string }; and the
// web app logs no password, no token and no body. Levels other than owner
// are reached by a person put under the account (E4.15), who needs no living
// worker: no headless is started here.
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

type Event = { name: string; data: Body };

// The machine of the account as the API sees it: the stream it holds open,
// and its replies. To list it answers that no headless is alive, which is so:
// no headless is started here.
class Machine {
  private readonly abort = new AbortController();
  private readonly queue: Event[] = [];
  private readonly waiters: { name: string; done: (event: Event) => void }[] =
    [];
  readonly events: Event[] = [];
  contentType = "";
  ended: Promise<void> = Promise.resolve();

  constructor(private readonly token: string) {}

  async open(): Promise<void> {
    const answer = await fetch(`${url}/local/stream`, {
      headers: { authorization: `Bearer ${this.token}` },
      signal: this.abort.signal,
    });
    assert.equal(answer.status, 200);
    this.contentType = answer.headers.get("content-type") ?? "";
    const reader = (answer.body as ReadableStream<Uint8Array>).getReader();
    this.ended = (async () => {
      const decoder = new TextDecoder();
      let held = "";
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) return;
          held += decoder.decode(value, { stream: true });
          let end: number;
          while ((end = held.search(/\r?\n\r?\n/)) !== -1) {
            this.take(held.slice(0, end));
            held = held.slice(end).replace(/^\r?\n\r?\n/, "");
          }
        }
      } catch {
        // closed by the test
      }
    })();
  }

  private take(block: string): void {
    let name = "message";
    const lines: string[] = [];
    for (const line of block.split(/\r?\n/)) {
      if (line.startsWith("event:")) name = line.slice(6).trim();
      else if (line.startsWith("data:")) lines.push(line.slice(5).trim());
    }
    if (lines.length === 0) return;
    assert.equal(lines.length, 1, `${name} is not one line of JSON`);
    const event = { name, data: JSON.parse(lines[0]) as Body };
    this.events.push(event);
    if (name === "list") {
      void this.reply({ ask: event.data.ask, ok: true, workers: [] });
      return;
    }
    const waiter = this.waiters.findIndex((one) => one.name === name);
    if (waiter === -1) this.queue.push(event);
    else this.waiters.splice(waiter, 1)[0].done(event);
  }

  next(name: string): Promise<Event> {
    const queued = this.queue.findIndex((event) => event.name === name);
    if (queued !== -1) return Promise.resolve(this.queue.splice(queued, 1)[0]);
    return new Promise((done) => this.waiters.push({ name, done }));
  }

  async reply(body: Body): Promise<void> {
    ok(await call("POST", "/local/reply", this.token, body));
  }

  close(): void {
    this.abort.abort();
  }
}

const olivePass = "olive-password-of-E4.1";
const ottoPass = "otto-password-of-E4.1";
const seen = [olivePass, ottoPass, "a body of E4.1 that is not logged"];
let olive = "";

before(async () => {
  account("olive", olivePass);
  account("otto", ottoPass);
  await start();
  olive = await tokenOf("olive", olivePass);
  seen.push(olive);
});

after(async () => {
  await stop();
  rmSync(scratch, { recursive: true, force: true });
});

test("E4.1: login answers 200 with a token and the level, and 401 on wrong creds", async () => {
  const answer = ok(
    await call("POST", "/login", undefined, {
      name: "olive",
      password: olivePass,
    }),
  );
  assert.deepEqual(Object.keys(answer).sort(), ["level", "token"]);
  assert.equal(answer.level, "owner");
  assert.equal(typeof answer.token, "string");
  assert.notEqual(answer.token, olive);
  seen.push(answer.token as string);
  const wrong = "Check the user name and the password.";
  refused(
    await call("POST", "/login", undefined, { name: "olive", password: "x" }),
    401,
    wrong,
  );
  refused(
    await call("POST", "/login", undefined, {
      name: "nobody",
      password: olivePass,
    }),
    401,
    wrong,
  );
});

test("E4.1: every route but version and login takes the token, and logout ends it", async () => {
  for (const [method, path] of [
    ["GET", "/status"],
    ["POST", "/logout"],
    ["GET", "/local/stream"],
    ["POST", "/local/reply"],
  ] as ["GET" | "POST", string][]) {
    const body = method === "POST" ? {} : undefined;
    refused(await call(method, path, undefined, body), 401, "Sign in.");
    refused(await call(method, path, "not-a-token", body), 401, "Sign in.");
  }
  assert.equal((await call("GET", "/version")).status, 200);
  const ended = await tokenOf("olive", olivePass);
  seen.push(ended);
  ok(await call("GET", "/status", ended));
  ok(await call("POST", "/logout", ended, {}));
  refused(await call("GET", "/status", ended), 401, "Sign in.");
  ok(await call("GET", "/status", olive));
});

test("E4.1: every answer of the API that is not 200 has the body { error }", async () => {
  const answer = await call("GET", "/no-route-of-E4.1", olive);
  assert.notEqual(answer.status, 200);
  assert.deepEqual(Object.keys(answer.body), ["error"]);
  assert.equal(typeof answer.body.error, "string");
});

test("E4.1: a level without the door is refused with 403, and a role with no on keel at its login", async () => {
  ok(
    await call("POST", "/settings/signin", olive, {
      name: "otto",
      kind: "person",
      level: "builder",
    }),
  );
  const otto = await tokenOf("otto", ottoPass);
  seen.push(otto);
  refused(
    await call("GET", "/workers", otto),
    403,
    "Your level may not do this.",
  );
  refused(
    await call("GET", "/local/stream", otto),
    403,
    "Your level may not do this.",
  );

  // In the flow in force at that moment: keel no for builder, on the next call.
  const flows = ok(await call("GET", "/settings", olive)).flows as {
    name: string;
    permissions: Record<string, Record<string, string>>;
  }[];
  const shut = structuredClone(flows.find(({ name }) => name === "typical"));
  assert.ok(shut);
  shut.name = "shut";
  shut.permissions.builder.keel = "no";
  ok(await call("POST", "/settings/flow", olive, shut));
  ok(await call("POST", "/settings/use", olive, { name: "shut" }));
  refused(
    await call("GET", "/manifold", otto),
    403,
    "Your level may not use keel.",
  );
  refused(
    await call("POST", "/login", undefined, {
      name: "otto",
      password: ottoPass,
    }),
    403,
    "Your level may not use keel.",
  );
  ok(await call("POST", "/settings/use", olive, { name: "typical" }));
  ok(await call("GET", "/manifold", otto));
});

test("E4.1: the stream of the owner is text/event-stream; a second one ends the first; each order holds ask, counting up", async () => {
  const first = new Machine(olive);
  await first.open();
  assert.match(first.contentType, /^text\/event-stream/);
  assert.equal(ok(await call("GET", "/status", olive)).connected, true);
  const second = new Machine(olive);
  await second.open();
  const ended = await Promise.race([
    first.ended.then(() => true),
    sleep(10000, false, { ref: false }),
  ]);
  assert.ok(ended, "the second stream did not end the first");
  first.close();
  for (let i = 0; i < 3; i += 1) ok(await call("GET", "/status", olive));
  const asks = second.events.map(({ data }) => data.ask as number);
  assert.ok(asks.length >= 3);
  for (let i = 1; i < asks.length; i += 1) assert.ok(asks[i] > asks[i - 1]);
  refused(
    await call("POST", "/say", olive, { kind: "nudge", to: "orch" }),
    400,
    "Send kind, to and text.",
  );
  ok(
    await call("POST", "/say", olive, {
      kind: "nudge",
      to: "orch",
      text: seen[2],
    }),
  );
  second.close();
});

test("E4.1: a token is held in memory only, and the web app logs no password, token or body", async () => {
  await stop();
  const before = log;
  await start();
  refused(await call("GET", "/status", olive), 401, "Sign in.");
  for (const text of seen) {
    assert.ok(!before.includes(text), `the web app wrote ${text} to its log`);
  }
});
