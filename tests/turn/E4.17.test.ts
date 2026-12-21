// Turn test of E4.17: the routes of the turn check list. sheet/new, whose
// door is sheetNew, makes the sheet of the next turn from the tasks of the
// flow in force; sheet/tick, for a level whose sheet is tick, ticks a task of
// the own role of the caller on the newest sheet, refuses a task of another
// role with 403 and one the sheet does not have with 400, and leaves a task
// ticked already as it was; GET sheet answers that sheet or the newest, and
// to a level whose sheet is tick the tasks of its own role only; sheet/edit
// puts a Sheet in the place of the sheet of that turn; sheet/commit sends the
// machine the event sheet with the sheet, the remote, the branch and ask;
// status carries turn. The builder is reached by a person put under the
// account at that level: no headless is started here.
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

before(async () => {
  account("olive", "olive-password-of-E4.17");
  account("otto", "otto-password-of-E4.17");
  await start();
  olive = await tokenOf("olive", "olive-password-of-E4.17");
  ok(
    await call("POST", "/settings/signin", olive, {
      name: "otto",
      kind: "person",
      level: "builder",
    }),
  );
  otto = await tokenOf("otto", "otto-password-of-E4.17");
});

after(async () => {
  machine?.close();
  await stop();
  rmSync(scratch, { recursive: true, force: true });
});

test("E4.17: a new sheet each turn from the tasks of the flow in force; status carries turn", async () => {
  assert.equal(ok(await call("GET", "/status", olive)).turn, 0);
  const typical = (
    ok(await call("GET", "/settings", olive)).flows as {
      name: string;
      tasks: { role: string; task: string }[];
    }[]
  ).find(({ name }) => name === "typical");
  assert.ok(typical);
  const first = ok(await call("POST", "/sheet/new", olive, { block: "E4.17" }));
  assert.deepEqual(first, {
    turn: 1,
    block: "E4.17",
    tasks: typical.tasks.map(({ role, task }) => ({
      role,
      task,
      ticked: null,
      by: null,
    })),
  });
  assert.equal(
    ok(await call("POST", "/sheet/new", olive, { block: "E4.17 again" })).turn,
    2,
  );
  assert.equal(ok(await call("GET", "/status", olive)).turn, 2);
  assert.deepEqual(ok(await call("GET", "/sheet?turn=1", olive)), first);
  assert.equal(ok(await call("GET", "/sheet", olive)).turn, 2);
  refused(
    await call("POST", "/sheet/new", otto, { block: "x" }),
    403,
    "Your level may not do this.",
  );
});

test("E4.17: the builder ticks its own tasks on the newest sheet, and reads its own role only", async () => {
  const sheet = ok(await call("GET", "/sheet", otto)) as unknown as Sheet;
  assert.equal(sheet.turn, 2);
  assert.ok(sheet.tasks.length > 0);
  assert.ok(sheet.tasks.every(({ role }) => role === "builder"));
  const task = sheet.tasks[0].task;
  ok(await call("POST", "/sheet/tick", otto, { task }));
  const ticked = (
    ok(await call("GET", "/sheet", olive)) as unknown as Sheet
  ).tasks.find((one) => one.role === "builder" && one.task === task);
  assert.match(ticked?.ticked ?? "", /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/);
  assert.equal(typeof ticked?.by, "string");
  ok(await call("POST", "/sheet/tick", otto, { task }));
  assert.deepEqual(
    (ok(await call("GET", "/sheet", olive)) as unknown as Sheet).tasks.find(
      (one) => one.role === "builder" && one.task === task,
    ),
    ticked,
  );
  const other = (
    ok(await call("GET", "/sheet", olive)) as unknown as Sheet
  ).tasks.find(({ role }) => role !== "builder");
  refused(
    await call("POST", "/sheet/tick", otto, { task: other?.task }),
    403,
    "That task is not of your role.",
  );
  refused(
    await call("POST", "/sheet/tick", otto, { task: "no such task" }),
    400,
    "No task of that name on this sheet.",
  );
  refused(
    await call("POST", "/sheet/tick", olive, { task }),
    403,
    "Your level may not do this.",
  );
});

test("E4.17: a sheet edited, and committed through the machine", async () => {
  ok(await call("POST", "/settings/git", olive, { remote: "r", branch: "b" }));
  const first = ok(
    await call("GET", "/sheet?turn=1", olive),
  ) as unknown as Sheet;
  const edited = {
    ...first,
    tasks: [
      ...first.tasks.slice(1),
      { role: "orch", task: "added by the person", ticked: null, by: null },
    ],
  };
  ok(await call("POST", "/sheet/edit", olive, edited));
  assert.deepEqual(ok(await call("GET", "/sheet?turn=1", olive)), edited);
  refused(
    await call("POST", "/sheet/edit", otto, edited),
    403,
    "Your level may not do this.",
  );

  machine = new Machine(olive);
  await machine.open();
  const { event, answer } = await ordered(
    machine,
    "sheet",
    call("POST", "/sheet/commit", olive, { turn: 1 }),
    { ok: false, error: "The sheet of E4.17 was not committed." },
  );
  assert.deepEqual(event.sheet, edited);
  assert.equal(event.remote, "r");
  assert.equal(event.branch, "b");
  assert.equal(typeof event.ask, "number");
  refused(answer, 502, "The sheet of E4.17 was not committed.");
});
