// Turn test of E4.19: GET /keel/api/manifold answers any sign-in with the
// Manifold of the account; the web app makes no call to Helm or to the
// server of Arch. The sign-in that is not the owner is a person put under the
// account at the level builder.
import { strict as assert } from "node:assert";
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import {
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

before(async () => {
  account("olive", "olive-password-of-E4.19");
  account("otto", "otto-password-of-E4.19");
  await start();
  olive = await tokenOf("olive", "olive-password-of-E4.19");
  ok(
    await call("POST", "/settings/signin", olive, {
      name: "otto",
      kind: "person",
      level: "builder",
    }),
  );
});

after(async () => {
  await stop();
  rmSync(scratch, { recursive: true, force: true });
});

test("E4.19: manifold answers any sign-in with the Manifold of the account", async () => {
  ok(
    await call("POST", "/settings/manifold", olive, {
      seam: "watch",
      use: "plugged",
      app: "helm",
    }),
  );
  const manifold = ok(await call("GET", "/settings", olive)).manifold;
  assert.equal((manifold as { app: string }).app, "keel");
  assert.deepEqual(
    (manifold as { seams: Record<string, unknown> }).seams.watch,
    { use: "plugged", app: "helm" },
  );
  assert.deepEqual(ok(await call("GET", "/manifold", olive)), manifold);
  const otto = await tokenOf("otto", "otto-password-of-E4.19");
  assert.deepEqual(ok(await call("GET", "/manifold", otto)), manifold);
});

test("E4.19: the web app makes no call to Helm or to the server of Arch", () => {
  for (const name of readdirSync(join(root, "app"))) {
    if (!name.endsWith(".ts")) continue;
    assert.doesNotMatch(
      readFileSync(join(root, "app", name), "utf8"),
      /\bfetch\(|\.request\(|["']node:https["']/,
      name,
    );
  }
});
