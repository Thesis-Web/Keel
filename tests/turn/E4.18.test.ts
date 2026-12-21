// Turn test of E4.18: the doors of the git. git/push, whose door is push,
// sends the machine push with the commit, the remote, the branch and ask,
// and answers whether the git accepted it and what it printed; git/pushed
// answers the last such answer for a commit, or 404; git/pin, whose door is
// pin, sends pin with the commit and the creds of the thing live-host; and
// git/pin-back, whose door is pinBack, sends pinback with those creds. A
// commit that is not full gives 400, and a push with no remote saved 409.
// The level that is refused is reached by a person put under the account.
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

const full = "c".repeat(40);
const sha256 = "d".repeat(64);
const live = "DEPLOY_HOST=e4-18.invalid\nDEPLOY_USER=e4-18";
let olive = "";
let machine: Machine;

before(async () => {
  account("olive", "olive-password-of-E4.18");
  account("otto", "otto-password-of-E4.18");
  await start();
  olive = await tokenOf("olive", "olive-password-of-E4.18");
  ok(
    await call("POST", "/settings/signin", olive, {
      name: "otto",
      kind: "person",
      level: "builder",
    }),
  );
});

after(async () => {
  machine?.close();
  await stop();
  rmSync(scratch, { recursive: true, force: true });
});

test("E4.18: a commit that is not full gives 400; a push with no remote saved 409", async () => {
  for (const commit of [
    "abc",
    "C".repeat(40),
    "c".repeat(41),
    "c".repeat(65),
  ]) {
    for (const door of ["/git/push", "/git/pin"]) {
      refused(
        await call("POST", door, olive, { commit }),
        400,
        "Send the full commit.",
      );
    }
  }
  refused(
    await call("POST", "/git/push", olive, { commit: full }),
    409,
    "Name the remote and the branch in settings first.",
  );
  refused(
    await call("GET", `/git/pushed?commit=${full}`, olive),
    404,
    "No push of that commit.",
  );
});

test("E4.18: push sends the machine push, and pushed holds the last answer for the commit", async () => {
  ok(
    await call("POST", "/settings/git", olive, {
      remote: "origin",
      branch: "main",
    }),
  );
  machine = new Machine(olive);
  await machine.open();
  for (const commit of [full, sha256]) {
    const { event, answer } = await ordered(
      machine,
      "push",
      call("POST", "/git/push", olive, { commit }),
      { ok: true, accepted: false, output: `not accepted: ${commit}` },
    );
    assert.equal(event.commit, commit);
    assert.equal(event.remote, "origin");
    assert.equal(event.branch, "main");
    assert.equal(typeof event.ask, "number");
    const pushed = { accepted: false, output: `not accepted: ${commit}` };
    assert.deepEqual(ok(answer), pushed);
    const otto = await tokenOf("otto", "otto-password-of-E4.18");
    assert.deepEqual(
      ok(await call("GET", `/git/pushed?commit=${commit}`, otto)),
      pushed,
    );
  }
});

test("E4.18: pin and pin-back send the creds of live-host with the order", async () => {
  ok(
    await call("POST", "/settings/thing", olive, {
      name: "live-host",
      creds: live,
    }),
  );
  const pin = call("POST", "/git/pin", olive, { commit: full });
  const pinned = (await machine.next("pin")).data;
  assert.equal(pinned.commit, full);
  assert.ok(Object.values(pinned).includes(live));
  assert.equal(typeof pinned.ask, "number");
  await machine.reply({ ask: pinned.ask, ok: false, error: "no pin here" });
  assert.notEqual((await pin).status, 200);

  const back = call("POST", "/git/pin-back", olive, {});
  const pinnedBack = (await machine.next("pinback")).data;
  assert.ok(Object.values(pinnedBack).includes(live));
  await machine.reply({ ask: pinnedBack.ask, ok: false, error: "no pin here" });
  assert.notEqual((await back).status, 200);
});

test("E4.18: the doors push, pin and pinBack are held by the level", async () => {
  const otto = await tokenOf("otto", "otto-password-of-E4.18");
  for (const [door, body] of [
    ["/git/push", { commit: full }],
    ["/git/pin", { commit: full }],
    ["/git/pin-back", {}],
  ] as [string, unknown][]) {
    refused(
      await call("POST", door, otto, body),
      403,
      "Your level may not do this.",
    );
  }
});
