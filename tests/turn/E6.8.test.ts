// Turn test of E6.8: each role its model. The type Flow has the field
// models, keyed by role: the text that names the model the headless of that
// role is started on. The first flow starts with six: the builder on
// claude-opus-5-5, the judge on claude-fable-5-2, the observer on
// claude-opus-5-5, the orch on claude-sonnet-5-5, the audit on
// claude-sonnet-5-5 and the arch on claude-opus-5-5. The web app adds to the event start, as model, the text
// of that role in the models of the flow in force, and nothing where the flow
// has none; a change, saved with the flow, works at the next spin up of that
// role. The first orch is started as any headless is started (E5.6), so the
// event begin carries the model of the orch as well. Settings shows the model
// of each role beside its entry for the machine. Here the machine of the
// account is played by the test on the stream of the account (E4.1, E4.2):
// it answers each order with a refusal, so that no headless is started and
// none is stood in for (E0.3). The part putting the model in the place of
// {model} for a living headless is left to live judging (A7).
import { strict as assert } from "node:assert";
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { after, before, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import * as ts from "typescript";

const root = resolve(__dirname, "../../..");
const scratch = mkdtempSync(join(tmpdir(), "keel-turn-"));
const data = join(scratch, "data");
mkdirSync(data);
const models = {
  builder: "claude-opus-5-5",
  judge: "claude-fable-5-2",
  observer: "claude-opus-5-5",
  orch: "claude-sonnet-5-5",
  audit: "claude-sonnet-5-5",
  arch: "claude-opus-5-5",
};

test("E6.8: the type Flow has models, a Record<string, string>", () => {
  const shapes = mkdtempSync(join(scratch, "shapes-"));
  const records = relative(shapes, join(root, "app/records.js"));
  const file = join(shapes, "models.ts");
  writeFileSync(
    file,
    [
      `import type { Flow } from ${JSON.stringify(records.startsWith(".") ? records : `./${records}`)};`,
      `type Same<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;`,
      `export const models: Same<Flow["models"], Record<string, string>> = true;`,
      "",
    ].join("\n"),
  );
  const program = ts.createProgram([file], {
    strict: true,
    noEmit: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    types: [],
    skipLibCheck: true,
  });
  assert.deepEqual(
    ts
      .getPreEmitDiagnostics(program)
      .map((one) => ts.flattenDiagnosticMessageText(one.messageText, " ")),
    [],
  );
});

test("E6.8: the first flow, app/typical.json, starts with the six models", () => {
  const typical = JSON.parse(
    readFileSync(join(root, "app/typical.json"), "utf8"),
  ) as { models: Record<string, string> };
  assert.deepEqual(typical.models, models);
});

test("E6.8: Settings shows the model of each role beside its entry for the machine", () => {
  const page = readFileSync(join(root, "app/page/index.html"), "utf8");
  assert.match(page, /\.models\b/, "the view shows no models");
  assert.match(page, /\.machine\b/);
});

type Body = Record<string, unknown>;
const user = "uma";
const password = randomBytes(12).toString("hex");
const passFile = join(scratch, "uma.pass");
writeFileSync(passFile, `${password}\n`, { mode: 0o600 });
let child: ChildProcess | null = null;
let url = "";
let token = "";

function freePort(): Promise<number> {
  return new Promise((done) => {
    const probe = createServer().listen(0, "127.0.0.1", () => {
      const { port } = probe.address() as { port: number };
      probe.close(() => done(port));
    });
  });
}

async function call(
  method: "GET" | "POST",
  path: string,
  body?: unknown,
): Promise<{ status: number; body: Body }> {
  const headers: Record<string, string> = { authorization: `Bearer ${token}` };
  if (body !== undefined) headers["content-type"] = "application/json";
  const answer = await fetch(`${url}/api${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: answer.status, body: (await answer.json()) as Body };
}

function ok(answer: { status: number; body: Body }): Body {
  assert.equal(answer.status, 200, JSON.stringify(answer.body));
  return answer.body;
}

// The machine of the account, played by the test: it reads the orders of the
// stream and answers each with a refusal, after the test has read it.
class Machine {
  private readonly abort = new AbortController();
  private readonly queue: { name: string; data: Body }[] = [];
  private readonly waiters: { name: string; done: (data: Body) => void }[] = [];

  async open(): Promise<void> {
    const answer = await fetch(`${url}/api/local/stream`, {
      headers: { authorization: `Bearer ${token}` },
      signal: this.abort.signal,
    });
    assert.equal(answer.status, 200);
    void this.pump((answer.body as ReadableStream<Uint8Array>).getReader());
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
        while ((end = held.indexOf("\n\n")) !== -1) {
          const block = held.slice(0, end);
          held = held.slice(end + 2);
          let name = "message";
          let line = "";
          for (const part of block.split("\n")) {
            if (part.startsWith("event:")) name = part.slice(6).trim();
            else if (part.startsWith("data:")) line = part.slice(5).trim();
          }
          if (line === "") continue;
          const order = JSON.parse(line) as Body;
          if (name === "list") {
            await this.reply({ ask: order.ask, ok: true, workers: [] });
            continue;
          }
          const waiter = this.waiters.findIndex((one) => one.name === name);
          if (waiter === -1) this.queue.push({ name, data: order });
          else this.waiters.splice(waiter, 1)[0].done(order);
        }
      }
    } catch {
      // the test closed it
    }
  }

  next(name: string): Promise<Body> {
    const queued = this.queue.findIndex((one) => one.name === name);
    if (queued !== -1)
      return Promise.resolve(this.queue.splice(queued, 1)[0].data);
    return new Promise((done) => this.waiters.push({ name, done }));
  }

  async reply(body: Body): Promise<void> {
    assert.equal((await call("POST", "/local/reply", body)).status, 200);
  }

  close(): void {
    this.abort.abort();
  }
}

before(async () => {
  const made = spawnSync(
    "npm",
    ["run", "account", "--", user, "--pass-file", passFile],
    { cwd: root, env: { ...process.env, KEEL_DATA: data }, encoding: "utf8" },
  );
  assert.equal(made.status, 0, `${made.stdout}${made.stderr}`);
  const port = await freePort();
  child = spawn("npm", ["start"], {
    cwd: root,
    env: {
      ...process.env,
      KEEL_HOST: "127.0.0.1",
      KEEL_PORT: String(port),
      KEEL_DATA: data,
    },
    detached: true,
  });
  url = `http://127.0.0.1:${port}/keel`;
  for (let i = 0; i < 300 && token === ""; i += 1) {
    try {
      const answer = await fetch(`${url}/api/login`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: user, password }),
      });
      token = ((await answer.json()) as { token: string }).token;
    } catch {
      await sleep(100);
    }
  }
  assert.ok(token, "npm start did not answer");
});

after(async () => {
  const running = child;
  if (running && running.exitCode === null && running.signalCode === null) {
    await new Promise<void>((done) => {
      running.on("exit", () => done());
      process.kill(-(running.pid as number), "SIGTERM");
    });
  }
  rmSync(scratch, { recursive: true, force: true });
});

test("E6.8: the flow typical of a new account gives each role its model, and start and begin carry the model of the flow in force", async () => {
  const flow = (ok(await call("GET", "/settings")).flows as Body[]).find(
    ({ name }) => name === "typical",
  ) as Body & { models: Record<string, string> };
  assert.deepEqual(flow.models, models);

  const machine = new Machine();
  await machine.open();
  try {
    const start = async (role: string): Promise<Body> => {
      const asked = call("POST", "/worker/start", {
        role,
        handler: role,
        hydration: "E6.8",
      });
      const event = await machine.next("start");
      await machine.reply({ ask: event.ask, ok: false, error: "None here." });
      assert.equal((await asked).status, 502);
      return event;
    };
    for (const [role, model] of Object.entries(models)) {
      assert.equal((await start(role)).model, model, role);
    }

    const begun = call("POST", "/build/start", {});
    const begin = await machine.next("begin");
    await machine.reply({ ask: begin.ask, ok: false, error: "None here." });
    assert.equal((await begun).status, 502);
    assert.equal(begin.model, "claude-sonnet-5-5");

    // A change of the model works at the next spin up of that role, and a
    // role the flow names no model for is sent none.
    const changed = { ...models, orch: "claude-opus-5-5" } as Record<
      string,
      string
    >;
    delete changed.judge;
    ok(await call("POST", "/settings/flow", { ...flow, models: changed }));
    assert.equal((await start("orch")).model, "claude-opus-5-5");
    assert.ok(!(await start("judge")).model, "a model is sent for the judge");
    ok(await call("POST", "/settings/flow", flow));
    assert.equal((await start("orch")).model, "claude-sonnet-5-5");
  } finally {
    machine.close();
  }
});
