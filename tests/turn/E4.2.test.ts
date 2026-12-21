// Turn test of E4.2: worker/start and local/reply. start takes role,
// handler, hydration and what; its door is spinUp; it sends the machine the
// event start with those fields, by and ask, and answers by the reply: 502
// with its error text on ok false; 409 with no machine connected; 400 on a
// body that lacks one of the first three. reply is for the level owner. No
// headless is started here: the machine of this test refuses the start, and
// the answer 200 with the worker is left to live judging.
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

// An order sent down the stream, the machine's reply, and the answer.
async function ordered(
  machine: Machine,
  name: string,
  asked: Promise<Answer>,
  reply: Body,
): Promise<{ event: Body; answer: Answer }> {
  const event = (await machine.next(name)).data;
  await machine.reply({ ask: event.ask, ...reply });
  return { event, answer: await asked };
}

let olive = "";
let otto = "";
let machine: Machine;

before(async () => {
  account("olive", "olive-password-of-E4.2");
  account("otto", "otto-password-of-E4.2");
  await start();
  olive = await tokenOf("olive", "olive-password-of-E4.2");
  ok(
    await call("POST", "/settings/signin", olive, {
      name: "otto",
      kind: "person",
      level: "builder",
    }),
  );
  otto = await tokenOf("otto", "otto-password-of-E4.2");
});

after(async () => {
  machine?.close();
  await stop();
  rmSync(scratch, { recursive: true, force: true });
});

const asked = {
  role: "builder",
  handler: "builder",
  hydration: "the hydration of E4.2",
};

test("E4.2: with no machine connected, start answers 409", async () => {
  refused(
    await call("POST", "/worker/start", olive, asked),
    409,
    "No machine is connected. Start the part of Keel on the machine first.",
  );
});

test("E4.2: start sends the machine what the caller named, by and ask, and answers a refusal with 502", async () => {
  machine = new Machine(olive);
  await machine.open();
  refused(
    await call("POST", "/worker/start", olive, {
      role: "builder",
      handler: "builder",
    }),
    400,
    "Send role, handler and hydration.",
  );
  const { event, answer } = await ordered(
    machine,
    "start",
    call("POST", "/worker/start", olive, { ...asked, what: "E4.2" }),
    { ok: false, error: "The machine of E4.2 refused it." },
  );
  assert.equal(event.role, "builder");
  assert.equal(event.handler, "builder");
  assert.equal(event.hydration, asked.hydration);
  assert.equal(event.what, "E4.2");
  assert.equal(event.by, "user");
  assert.equal(typeof event.ask, "number");
  refused(answer, 502, "The machine of E4.2 refused it.");
});

test("E4.2: the door is spinUp, and reply is for the level owner", async () => {
  refused(
    await call("POST", "/worker/start", otto, asked),
    403,
    "Your level may not spin up builder.",
  );
  refused(
    await call("POST", "/local/reply", otto, { ask: 1, ok: true }),
    403,
    "Your level may not do this.",
  );
});
