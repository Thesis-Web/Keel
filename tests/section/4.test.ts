// Section test of section 4 (E4.1 to E4.19): the API of the web app under
// /keel/api/. It runs `npm start` with KEEL_DATA in a folder of its own, makes
// the accounts with `npm run account`, and reaches the API as its users do:
// the owner signs in, and holds the stream open as the machine of the account
// does, answering the orders that come down it. It imports no module of app/,
// local/ or mcp/.
// No worker is alive here, and the test stands in for none (E0.3): to the
// order list it answers that no headless is alive, which is so, and an order
// to start or to kill one it answers with a refusal. What only a living
// worker shows is left to live judging: an agent signed in (E4.14), so every
// door of a level that is not owner and its 403 (E4.2 spinUp, E4.3 the
// observer's spinDownWhenNoneAlive, E4.4, E4.5, E4.17 tick and the sheet of a
// level whose sheet is tick), the refusal at login of a role whose permission
// on keel is no (E4.1), a cancel working on the next call of a worker
// (E4.15), the creds of a thing handed to a role (E4.16), and the answers of
// start, tokens, pin and pin-back that a living worker or the pin of a
// machine gives. E4.10 to E4.13 are what the workers and the page do; the
// test holds Keel to calling no git, git host or machine of its own.
import { strict as assert } from "node:assert";
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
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
const scratch = mkdtempSync(join(tmpdir(), "keel-section-4-"));
const data = join(scratch, "data");
mkdirSync(data);

type Body = Record<string, unknown>;
type Answer = { status: number; body: Body };

const passwords = {
  olive: "olive-password-of-section-4",
  otto: "otto-password-of-section-4",
  "olive-builder": "builder-password-of-section-4",
  "olive-judge": "judge-password-of-section-4",
};
const seen: string[] = [...Object.values(passwords)];

function account(...args: string[]): void {
  const run = spawnSync("npm", ["run", "account", "--", ...args], {
    cwd: root,
    env: { ...process.env, KEEL_DATA: data },
    encoding: "utf8",
  });
  assert.equal(run.status, 0, `${run.stdout}${run.stderr}`);
}

function passFile(name: keyof typeof passwords): string {
  const file = join(scratch, `${name}.pass`);
  writeFileSync(file, `${passwords[name]}\n`, { mode: 0o600 });
  return file;
}

type App = { child: ChildProcess; url: string; out: () => string };
let app: App;
let port = 0;

function freePort(): Promise<number> {
  return new Promise((done) => {
    const probe = createServer().listen(0, "127.0.0.1", () => {
      const { port: free } = probe.address() as { port: number };
      probe.close(() => done(free));
    });
  });
}

const logs: string[] = [];

// `npm start` (E1.5) with KEEL_DATA, ready once /keel/api/version answers.
async function start(): Promise<App> {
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
  });
  const at = logs.push("") - 1;
  let ended = false;
  child.stdout.on("data", (chunk: Buffer) => (logs[at] += chunk.toString()));
  child.stderr.on("data", (chunk: Buffer) => (logs[at] += chunk.toString()));
  child.on("exit", () => (ended = true));
  const url = `http://127.0.0.1:${port}/keel`;
  for (let i = 0; i < 300; i += 1) {
    if (ended) throw new Error(`npm start ended:\n${logs[at]}`);
    try {
      if ((await fetch(`${url}/api/version`)).status === 200) {
        return { child, url, out: () => logs[at] };
      }
    } catch {
      // not listening yet
    }
    await sleep(100);
  }
  process.kill(-(child.pid as number), "SIGTERM");
  throw new Error(`npm start did not answer:\n${logs[at]}`);
}

function stop(running: App): Promise<void> {
  return new Promise((done) => {
    if (running.child.exitCode !== null || running.child.signalCode !== null) {
      done();
      return;
    }
    running.child.on("exit", () => done());
    process.kill(-(running.child.pid as number), "SIGTERM");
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
  const answer = await fetch(`${app.url}/api${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });
  const text = await answer.text();
  let parsed: Body;
  try {
    parsed = JSON.parse(text) as Body;
  } catch {
    parsed = { text };
  }
  return { status: answer.status, body: parsed };
}

// Every answer of the API that is not 200 has the body { "error": string }.
function refused(answer: Answer, status: number, error: string): void {
  assert.deepEqual(answer, { status, body: { error } });
}

function ok(answer: Answer): Body {
  assert.equal(answer.status, 200, JSON.stringify(answer.body));
  return answer.body;
}

async function login(
  name: string,
  password: string,
  worker?: string,
): Promise<Answer> {
  const body: Body = { name, password };
  if (worker !== undefined) body.worker = worker;
  return call("POST", "/login", undefined, body);
}

async function tokenOf(name: keyof typeof passwords): Promise<string> {
  const answer = ok(await login(name, passwords[name]));
  assert.equal(typeof answer.token, "string");
  seen.push(answer.token as string);
  return answer.token as string;
}

type Event = { name: string; data: Body };

// The machine of an account as the API sees it: the stream it holds open
// (E4.1) and the replies it sends (E4.2). To list it answers that no headless
// is alive.
class Machine {
  private readonly abort = new AbortController();
  private readonly queue: Event[] = [];
  private readonly waiters: { name: string; done: (event: Event) => void }[] =
    [];
  readonly asks: number[] = [];
  ended: Promise<void> = Promise.resolve();
  contentType = "";

  constructor(private readonly token: string) {}

  async open(): Promise<void> {
    const answer = await fetch(`${app.url}/api/local/stream`, {
      headers: { authorization: `Bearer ${this.token}` },
      signal: this.abort.signal,
    });
    assert.equal(answer.status, 200);
    this.contentType = answer.headers.get("content-type") ?? "";
    const reader = (answer.body as ReadableStream<Uint8Array>).getReader();
    this.ended = this.pump(reader);
  }

  private async pump(
    reader: ReadableStreamDefaultReader<Uint8Array>,
  ): Promise<void> {
    const decoder = new TextDecoder();
    let held = "";
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) return;
        held += decoder.decode(value, { stream: true });
        let end: number;
        while ((end = held.search(/\r?\n\r?\n/)) !== -1) {
          const block = held.slice(0, end);
          held = held.slice(end).replace(/^\r?\n\r?\n/, "");
          this.take(block);
        }
      }
    } catch {
      // the test closed it
    }
  }

  private take(block: string): void {
    let name = "message";
    const lines: string[] = [];
    for (const line of block.split(/\r?\n/)) {
      if (line.startsWith("event:")) name = line.slice(6).trim();
      else if (line.startsWith("data:")) lines.push(line.slice(5).trim());
    }
    if (lines.length === 0) return;
    assert.equal(lines.length, 1, `the event ${name} is not one line of JSON`);
    const event = { name, data: JSON.parse(lines[0]) as Body };
    assert.equal(typeof event.data.ask, "number", `${name} holds no ask`);
    this.asks.push(event.data.ask as number);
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
    const answer = await call("POST", "/local/reply", this.token, body);
    assert.equal(answer.status, 200, JSON.stringify(answer.body));
  }

  close(): void {
    this.abort.abort();
  }
}

// An order the API sends down the stream, and the answer of its call once
// the machine has replied.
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

const iso = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;
const full = "a".repeat(64);
const fullShort = "b".repeat(40);
let olive = "";
let machine: Machine;

before(async () => {
  account("olive", "--pass-file", passFile("olive"));
  account("otto", "--pass-file", passFile("otto"));
  account(
    "olive-builder",
    "--pass-file",
    passFile("olive-builder"),
    "--under",
    "olive",
    "--level",
    "builder",
  );
  app = await start();
});

after(async () => {
  machine?.close();
  if (app) await stop(app);
  rmSync(scratch, { recursive: true, force: true });
});

test("section 4: login answers a token and the level, and refuses wrong creds with 401", async () => {
  const wrong = "Check the user name and the password.";
  refused(await login("olive", "not-the-password"), 401, wrong);
  refused(await login("nobody-here", "x"), 401, wrong);
  const answer = ok(await login("olive", passwords.olive));
  assert.deepEqual(Object.keys(answer).sort(), ["level", "token"]);
  seen.push(answer.token as string);
  assert.equal(answer.level, "owner");
  olive = await tokenOf("olive");
  assert.notEqual(olive, answer.token, "two sign-ins were given one token");
});

test("section 4: every route but version and login takes the token, and checks it on every call", async () => {
  const routes: ["GET" | "POST", string][] = [
    ["POST", "/logout"],
    ["GET", "/local/stream"],
    ["POST", "/local/reply"],
    ["POST", "/worker/start"],
    ["POST", "/worker/kill"],
    ["GET", "/workers"],
    ["POST", "/say"],
    ["GET", "/said?after=0"],
    ["GET", "/wait"],
    ["POST", "/tokens"],
    ["GET", "/status"],
    ["POST", "/build/start"],
    ["POST", "/build/stop"],
    ["GET", "/settings"],
    ["POST", "/settings/signin"],
    ["POST", "/settings/cancel"],
    ["POST", "/settings/flow"],
    ["POST", "/settings/use"],
    ["POST", "/settings/thing"],
    ["POST", "/settings/git"],
    ["POST", "/settings/manifold"],
    ["GET", "/thing?name=keel"],
    ["POST", "/sheet/new"],
    ["POST", "/sheet/tick"],
    ["GET", "/sheet"],
    ["POST", "/sheet/edit"],
    ["POST", "/sheet/commit"],
    ["POST", "/git/push"],
    ["GET", `/git/pushed?commit=${full}`],
    ["POST", "/git/pin"],
    ["POST", "/git/pin-back"],
    ["GET", "/manifold"],
  ];
  for (const [method, path] of routes) {
    const body = method === "POST" ? {} : undefined;
    refused(await call(method, path, undefined, body), 401, "Sign in.");
    refused(
      await call(method, path, "not-a-token-keel-gave", body),
      401,
      "Sign in.",
    );
  }
  assert.equal((await call("GET", "/version")).status, 200);

  const ended = await tokenOf("olive");
  ok(await call("GET", "/status", ended));
  ok(await call("POST", "/logout", ended, {}));
  refused(await call("GET", "/status", ended), 401, "Sign in.");
  ok(await call("GET", "/status", olive));
});

test("section 4: with no machine connected, status says so, and start and build/start answer 409", async () => {
  const status = ok(await call("GET", "/status", olive));
  assert.equal(status.connected, false);
  assert.deepEqual(status.workers, []);
  assert.equal(status.waiting, 0);
  assert.equal(status.turn, 0);
  const none =
    "No machine is connected. Start the part of Keel on the machine first.";
  refused(
    await call("POST", "/worker/start", olive, {
      role: "builder",
      handler: "builder",
      hydration: "the hydration of section 4",
    }),
    409,
    none,
  );
  refused(await call("POST", "/build/start", olive, {}), 409, none);
});

test("section 4: git/push refuses a commit that is not full, and a push with no remote saved", async () => {
  for (const commit of ["abc", "A".repeat(40), "a".repeat(41), `${full}0`]) {
    refused(
      await call("POST", "/git/push", olive, { commit }),
      400,
      "Send the full commit.",
    );
    refused(
      await call("POST", "/git/pin", olive, { commit }),
      400,
      "Send the full commit.",
    );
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

test("section 4: the stream of the owner is text/event-stream, held open; a second one ends the first", async () => {
  const first = new Machine(olive);
  await first.open();
  assert.match(first.contentType, /^text\/event-stream/);
  assert.equal(ok(await call("GET", "/status", olive)).connected, true);

  machine = new Machine(olive);
  await machine.open();
  const ended = await Promise.race([
    first.ended.then(() => true),
    sleep(10000, false, { ref: false }),
  ]);
  assert.ok(ended, "the second stream did not end the first");
  first.close();
  assert.equal(ok(await call("GET", "/status", olive)).connected, true);
});

test("section 4: worker/start hands the machine what the caller named, and answers its refusal with 502", async () => {
  refused(
    await call("POST", "/worker/start", olive, {
      role: "builder",
      handler: "builder",
    }),
    400,
    "Send role, handler and hydration.",
  );
  const hydration = "the hydration of a builder of section 4";
  seen.push(hydration);
  const { event, answer } = await ordered(
    machine,
    "start",
    call("POST", "/worker/start", olive, {
      role: "builder",
      handler: "builder",
      hydration,
      what: "E4.2",
    }),
    { ok: false, error: "The machine refused it." },
  );
  assert.equal(event.role, "builder");
  assert.equal(event.handler, "builder");
  assert.equal(event.hydration, hydration);
  assert.equal(event.what, "E4.2");
  assert.equal(event.by, "user");
  refused(answer, 502, "The machine refused it.");
});

test("section 4: worker/kill sends kill, and workers and status read the list of the machine", async () => {
  refused(await call("POST", "/worker/kill", olive, {}), 400, "Send worker.");
  const { event, answer } = await ordered(
    machine,
    "kill",
    call("POST", "/worker/kill", olive, { worker: "builder-1" }),
    { ok: false, error: "No living worker named builder-1." },
  );
  assert.equal(event.worker, "builder-1");
  assert.equal(event.by, "user");
  refused(answer, 502, "No living worker named builder-1.");

  assert.deepEqual(ok(await call("GET", "/workers", olive)), { workers: [] });
  const status = ok(await call("GET", "/status", olive));
  assert.equal(status.connected, true);
  assert.deepEqual(status.workers, []);
  refused(await call("POST", "/tokens", olive, {}), 400, "Send tokens.");
});

test("section 4: say puts a saying in the lists of the account, and said reads them", async () => {
  refused(
    await call("POST", "/say", olive, { kind: "nudge", to: "orch" }),
    400,
    "Send kind, to and text.",
  );
  refused(
    await call("POST", "/say", olive, { kind: "shout", to: "orch", text: "x" }),
    400,
    "kind is flag or nudge.",
  );
  const texts = ["section 4 nudges the orch", "section 4 flags the builder"];
  seen.push(...texts);
  assert.deepEqual(
    ok(
      await call("POST", "/say", olive, {
        kind: "nudge",
        to: "orch",
        text: texts[0],
      }),
    ),
    { n: 1 },
  );
  assert.deepEqual(
    ok(
      await call("POST", "/say", olive, {
        kind: "flag",
        to: "builder",
        text: texts[1],
        from: "keel",
      }),
    ),
    { n: 2 },
  );
  const said = ok(await call("GET", "/said?after=0", olive)).sayings as Body[];
  assert.equal(said.length, 2);
  assert.deepEqual(
    said.map(({ n, kind, from, to, text }) => ({ n, kind, from, to, text })),
    [
      { n: 1, kind: "nudge", from: "user", to: "orch", text: texts[0] },
      { n: 2, kind: "flag", from: "user", to: "builder", text: texts[1] },
    ],
  );
  for (const saying of said) {
    assert.equal(
      Object.keys(saying).sort().join(" "),
      "at from kind n text to",
    );
    assert.match(saying.at as string, iso);
  }
  assert.deepEqual(
    (ok(await call("GET", "/said?after=1", olive)).sayings as Body[]).map(
      ({ n }) => n,
    ),
    [2],
  );

  // n counts under each account, and an account reads only its own.
  const otto = await tokenOf("otto");
  assert.deepEqual(
    ok(
      await call("POST", "/say", otto, {
        kind: "nudge",
        to: "orch",
        text: "otto",
      }),
    ),
    { n: 1 },
  );
  assert.equal(
    (ok(await call("GET", "/said?after=0", otto)).sayings as Body[]).length,
    1,
  );
  assert.equal(ok(await call("GET", "/status", olive)).waiting, 2);
});

test("section 4: wait answers the sayings to person, oldest first, takes each once, and is held until one is said", async () => {
  const say = (text: string): Promise<Answer> =>
    call("POST", "/say", olive, { kind: "nudge", to: "person", text });
  ok(await say("to the person, one"));
  ok(await say("to the person, two"));
  const both = ok(await call("GET", "/wait", olive)).sayings as Body[];
  assert.deepEqual(
    both.map(({ text, to }) => ({ text, to })),
    [
      { text: "to the person, one", to: "person" },
      { text: "to the person, two", to: "person" },
    ],
  );
  // The sayings to the orch and the builder are not the person's.
  assert.equal(ok(await call("GET", "/status", olive)).waiting, 2);

  const held = call("GET", "/wait", olive);
  await sleep(300);
  ok(await say("to the person, three"));
  const answered = ok(await held).sayings as Body[];
  assert.deepEqual(
    answered.map(({ text }) => text),
    ["to the person, three"],
  );

  // A wait that ends before it is answered takes nothing.
  const abort = new AbortController();
  const gone = call("GET", "/wait", olive, undefined, abort.signal).catch(
    () => null,
  );
  await sleep(300);
  abort.abort();
  await gone;
  await sleep(300);
  ok(await say("to the person, four"));
  const kept = ok(await call("GET", "/wait", olive)).sayings as Body[];
  assert.deepEqual(
    kept.map(({ text }) => text),
    ["to the person, four"],
  );
  assert.equal(ok(await call("GET", "/status", olive)).waiting, 2);
});

test("section 4: build/start empties the lists and sends begin; build/stop stops by a flag to the orch, or kills all", async () => {
  const { event, answer } = await ordered(
    machine,
    "begin",
    call("POST", "/build/start", olive, {}),
    { ok: false, error: "The machine did not begin." },
  );
  assert.equal(typeof event.ask, "number");
  refused(answer, 502, "The machine did not begin.");
  assert.deepEqual(ok(await call("GET", "/said?after=0", olive)).sayings, []);
  assert.equal(ok(await call("GET", "/status", olive)).waiting, 0);

  refused(await call("POST", "/build/stop", olive, {}), 400, "Send now.");
  const stopped = ok(await call("POST", "/build/stop", olive, { now: false }));
  const said = ok(await call("GET", "/said?after=0", olive)).sayings as Body[];
  assert.deepEqual(
    said.map(({ n, kind, from, to, text }) => ({ n, kind, from, to, text })),
    [{ n: stopped.n, kind: "flag", from: "user", to: "orch", text: "stop" }],
  );
  assert.equal(ok(await call("GET", "/status", olive)).waiting, 1);

  const now = await ordered(
    machine,
    "killall",
    call("POST", "/build/stop", olive, { now: true }),
    { ok: true, killed: [] },
  );
  assert.deepEqual(ok(now.answer), { killed: [] });
  assert.equal(ok(await call("GET", "/status", olive)).waiting, 0);
});

test("section 4: an agent must give the name of a living worker at login", async () => {
  refused(
    await login("olive-builder", passwords["olive-builder"]),
    400,
    "Send the name of the worker you were spun up as.",
  );
  refused(
    await login("olive-builder", passwords["olive-builder"], "builder-1"),
    403,
    "No living worker named builder-1.",
  );
  refused(
    await login("olive-builder", "not-the-password", "builder-1"),
    401,
    "Check the user name and the password.",
  );
});

test("section 4: the settings of the account, read and saved through their routes", async () => {
  const settings = ok(await call("GET", "/settings", olive));
  for (const key of ["signIns", "flows", "use", "things", "git", "manifold"]) {
    assert.ok(key in settings, `settings has no ${key}`);
  }
  assert.equal(settings.use, "typical");
  assert.deepEqual([...(settings.things as string[])].sort(), [
    "arch",
    "git",
    "keel",
    "live-host",
  ]);
  const signIns = settings.signIns as Body[];
  for (const signIn of signIns) {
    assert.deepEqual(Object.keys(signIn).sort(), [
      "account",
      "kind",
      "level",
      "name",
      "off",
    ]);
  }
  assert.deepEqual(
    signIns.find(({ name }) => name === "olive-builder"),
    {
      name: "olive-builder",
      kind: "agent",
      level: "builder",
      account: "olive",
      off: false,
    },
  );
  assert.ok(
    !signIns.some(({ name }) => name === "otto"),
    "otto is not under olive",
  );

  // An agent made, refused where its name is taken or its level is not there.
  ok(
    await call("POST", "/settings/signin", olive, {
      name: "olive-judge",
      kind: "agent",
      level: "judge",
      password: passwords["olive-judge"],
    }),
  );
  refused(
    await call("POST", "/settings/signin", olive, {
      name: "otto",
      kind: "agent",
      level: "judge",
      password: "x-password",
    }),
    409,
    "The name otto is taken.",
  );
  refused(
    await call("POST", "/settings/signin", olive, {
      name: "nobody-here",
      kind: "person",
      level: "builder",
    }),
    404,
    "No account named nobody-here.",
  );
  refused(
    await call("POST", "/settings/signin", olive, {
      name: "olive-chief",
      kind: "agent",
      level: "chief",
      password: "x-password",
    }),
    400,
    "No level named chief.",
  );
  const judge = (
    ok(await call("GET", "/settings", olive)).signIns as Body[]
  ).find(({ name }) => name === "olive-judge");
  assert.deepEqual(judge, {
    name: "olive-judge",
    kind: "agent",
    level: "judge",
    account: "olive",
    off: false,
  });
  refused(
    await login("olive-judge", passwords["olive-judge"], "judge-1"),
    403,
    "No living worker named judge-1.",
  );

  // Its creds cancelled, and given back.
  ok(
    await call("POST", "/settings/cancel", olive, {
      name: "olive-judge",
      off: true,
    }),
  );
  const cancelled = (
    ok(await call("GET", "/settings", olive)).signIns as Body[]
  ).find(({ name }) => name === "olive-judge");
  assert.equal(cancelled?.off, true);
  refused(
    await login("olive-judge", passwords["olive-judge"], "judge-1"),
    401,
    "Check the user name and the password.",
  );
  ok(
    await call("POST", "/settings/cancel", olive, {
      name: "olive-judge",
      off: false,
    }),
  );
  refused(
    await login("olive-judge", passwords["olive-judge"], "judge-1"),
    403,
    "No living worker named judge-1.",
  );

  // A flow saved under its name and put in force, and back.
  const typical = (settings.flows as Body[]).find(
    ({ name }) => name === "typical",
  );
  assert.ok(typical, "no flow typical");
  ok(await call("POST", "/settings/flow", olive, { ...typical, name: "lean" }));
  const flows = ok(await call("GET", "/settings", olive)).flows as Body[];
  assert.deepEqual(flows.map(({ name }) => name).sort(), ["lean", "typical"]);
  ok(await call("POST", "/settings/use", olive, { name: "lean" }));
  assert.equal(ok(await call("GET", "/settings", olive)).use, "lean");
  ok(await call("POST", "/settings/use", olive, { name: "typical" }));

  // A thing, the git setup and the seams.
  const live = "DEPLOY_HOST=section-4.invalid\nDEPLOY_USER=section-4";
  seen.push("section-4.invalid");
  ok(
    await call("POST", "/settings/thing", olive, {
      name: "db",
      creds: "DB=section-4",
    }),
  );
  ok(
    await call("POST", "/settings/thing", olive, {
      name: "live-host",
      creds: live,
    }),
  );
  ok(
    await call("POST", "/settings/git", olive, {
      remote: "origin",
      branch: "main",
    }),
  );
  const saved = ok(await call("GET", "/settings", olive));
  assert.deepEqual([...(saved.things as string[])].sort(), [
    "arch",
    "db",
    "git",
    "keel",
    "live-host",
  ]);
  assert.deepEqual(saved.git, { remote: "origin", branch: "main" });
  for (const seam of ["handlers", "build"]) {
    refused(
      await call("POST", "/settings/manifold", olive, {
        seam,
        use: "plugged",
        app: "arch",
      }),
      400,
      "That seam is always own.",
    );
  }
  ok(
    await call("POST", "/settings/manifold", olive, {
      seam: "stack",
      use: "plugged",
      app: "arch",
    }),
  );
  assert.deepEqual(
    (ok(await call("GET", "/settings", olive)).manifold as { seams: Body })
      .seams.stack,
    { use: "plugged", app: "arch" },
  );
});

test("section 4: the turn check list: a new sheet each turn from the tasks of the flow in force, read, edited and committed", async () => {
  const typical = (
    ok(await call("GET", "/settings", olive)).flows as Body[]
  ).find(({ name }) => name === "typical") as {
    tasks: { role: string; task: string }[];
  };
  const first = ok(await call("POST", "/sheet/new", olive, { block: "E2.1" }));
  assert.deepEqual(first, {
    turn: 1,
    block: "E2.1",
    tasks: typical.tasks.map(({ role, task }) => ({
      role,
      task,
      ticked: null,
      by: null,
    })),
  });
  const second = ok(
    await call("POST", "/sheet/new", olive, { block: "E2.2 to E2.4" }),
  );
  assert.equal(second.turn, 2);
  assert.equal(ok(await call("GET", "/status", olive)).turn, 2);
  assert.deepEqual(ok(await call("GET", "/sheet", olive)), second);
  assert.deepEqual(ok(await call("GET", "/sheet?turn=1", olive)), first);

  const edited = {
    ...first,
    tasks: [
      ...(first.tasks as Body[]).slice(1),
      { role: "orch", task: "a task the person added", ticked: null, by: null },
    ],
  };
  ok(await call("POST", "/sheet/edit", olive, edited));
  assert.deepEqual(ok(await call("GET", "/sheet?turn=1", olive)), edited);

  const { event, answer } = await ordered(
    machine,
    "sheet",
    call("POST", "/sheet/commit", olive, { turn: 1 }),
    { ok: false, error: "The sheet was not committed." },
  );
  assert.deepEqual(event.sheet, edited);
  assert.equal(event.remote, "origin");
  assert.equal(event.branch, "main");
  refused(answer, 502, "The sheet was not committed.");
});

test("section 4: the doors of the git send push, pin and pinback to the machine, and git/pushed holds the last answer of a push", async () => {
  const { event, answer } = await ordered(
    machine,
    "push",
    call("POST", "/git/push", olive, { commit: full }),
    { ok: true, accepted: false, output: "the push was not accepted" },
  );
  assert.equal(event.commit, full);
  assert.equal(event.remote, "origin");
  assert.equal(event.branch, "main");
  const pushed = { accepted: false, output: "the push was not accepted" };
  assert.deepEqual(ok(answer), pushed);
  assert.deepEqual(
    ok(await call("GET", `/git/pushed?commit=${full}`, olive)),
    pushed,
  );
  refused(
    await call("GET", `/git/pushed?commit=${fullShort}`, olive),
    404,
    "No push of that commit.",
  );

  const live = "DEPLOY_HOST=section-4.invalid\nDEPLOY_USER=section-4";
  const pin = call("POST", "/git/pin", olive, { commit: fullShort });
  const pinned = (await machine.next("pin")).data;
  assert.equal(pinned.commit, fullShort);
  assert.ok(
    Object.values(pinned).includes(live),
    "pin carries no creds of live-host",
  );
  await machine.reply({
    ask: pinned.ask,
    ok: false,
    error: "No pin on this machine.",
  });
  await pin;

  const back = call("POST", "/git/pin-back", olive, {});
  const pinnedBack = (await machine.next("pinback")).data;
  assert.ok(
    Object.values(pinnedBack).includes(live),
    "pinback carries no creds of live-host",
  );
  await machine.reply({
    ask: pinnedBack.ask,
    ok: false,
    error: "No pin on this machine.",
  });
  await back;
});

test("section 4: manifold answers the Manifold of the account", async () => {
  const manifold = ok(await call("GET", "/manifold", olive));
  assert.deepEqual(manifold, {
    app: "keel",
    seams: {
      "sign-in": { use: "own", app: null },
      stack: { use: "plugged", app: "arch" },
      git: { use: "plugged", app: "arch" },
      handlers: { use: "own", app: null },
      build: { use: "own", app: null },
      watch: { use: "own", app: null },
    },
  });
});

test("section 4: each order holds a number, ask, which counts up", () => {
  assert.ok(machine.asks.length >= 8);
  for (let i = 1; i < machine.asks.length; i += 1) {
    assert.ok(
      machine.asks[i] > machine.asks[i - 1],
      `ask ${machine.asks.join(", ")}`,
    );
  }
});

test("section 4: a token is held in memory only, and the web app logs no password, token or body", async () => {
  machine.close();
  await stop(app);
  app = await start();
  refused(await call("GET", "/status", olive), 401, "Sign in.");
  ok(await login("olive", passwords.olive));
  const written = logs.join("\n");
  for (const text of seen) {
    assert.ok(!written.includes(text), `the web app wrote to its log: ${text}`);
  }
});

test("section 4: the web app calls no git, git host or machine of its own", () => {
  const found: string[] = [];
  const walk = (folder: string): void => {
    for (const entry of readdirSync(join(root, folder), {
      withFileTypes: true,
    })) {
      const path = `${folder}/${entry.name}`;
      if (entry.isDirectory()) walk(path);
      else if (entry.name.endsWith(".ts")) found.push(path);
    }
  };
  walk("app");
  for (const path of found) {
    assert.doesNotMatch(
      readFileSync(join(root, path), "utf8"),
      /["'](node:)?child_process["']/,
      `${path} runs a command`,
    );
  }
});
