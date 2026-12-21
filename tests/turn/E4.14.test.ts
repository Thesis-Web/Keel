// Turn test of E4.14: Keel catches the wrong creds. A sign-in of the kind
// agent must give worker at the login, or 400; Keel asks the machine for its
// list, and where no living worker has that name, 403. That a worker spun up
// as another role is refused and the orch flagged, and that the token of an
// agent carries the worker name, need a living worker and are left to live
// judging: no headless is started here.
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

const agentPass = "agent-password-of-E4.14";
let machine: Machine;

before(async () => {
  account("olive", "olive-password-of-E4.14");
  account("olive-builder", agentPass, "--under", "olive", "--level", "builder");
  await start();
});

after(async () => {
  machine?.close();
  await stop();
  rmSync(scratch, { recursive: true, force: true });
});

const login = (worker?: string): Promise<Answer> =>
  call("POST", "/login", undefined, {
    name: "olive-builder",
    password: agentPass,
    ...(worker === undefined ? {} : { worker }),
  });

test("E4.14: an agent must give the name of the worker it was spun up as", async () => {
  refused(
    await login(),
    400,
    "Send the name of the worker you were spun up as.",
  );
});

test("E4.14: Keel asks the machine for its list, and refuses a worker that is not alive", async () => {
  const olive = await tokenOf("olive", "olive-password-of-E4.14");
  machine = new Machine(olive);
  await machine.open();
  const listed = machine.events.filter(({ name }) => name === "list").length;
  refused(await login("builder-1"), 403, "No living worker named builder-1.");
  assert.ok(
    machine.events.filter(({ name }) => name === "list").length > listed,
    "Keel did not ask the machine for its list",
  );
});
