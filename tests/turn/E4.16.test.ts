// Turn test of E4.16: GET /keel/api/thing hands the creds of an outside thing
// to a caller whose role has yes, read or write on it in the flow in force,
// refuses with 403 where it has no, and answers 404 for a thing the account
// does not have. In the first flow the judge has the creds to the live host
// and the builder has none; a user gives the builder one by changing that
// permission. The roles are reached by a person put under the account at
// that level: no headless is started here.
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

const live = "DEPLOY_HOST=e4-16.invalid\nDEPLOY_USER=e4-16";
let olive = "";

before(async () => {
  account("olive", "olive-password-of-E4.16");
  account("jude", "jude-password-of-E4.16");
  account("otto", "otto-password-of-E4.16");
  await start();
  olive = await tokenOf("olive", "olive-password-of-E4.16");
  for (const [name, level] of [
    ["jude", "judge"],
    ["otto", "builder"],
  ]) {
    ok(
      await call("POST", "/settings/signin", olive, {
        name,
        kind: "person",
        level,
      }),
    );
  }
  ok(
    await call("POST", "/settings/thing", olive, {
      name: "live-host",
      creds: live,
    }),
  );
});

after(async () => {
  await stop();
  rmSync(scratch, { recursive: true, force: true });
});

test("E4.16: the judge has the creds to the live host in the first flow", async () => {
  const jude = await tokenOf("jude", "jude-password-of-E4.16");
  assert.deepEqual(ok(await call("GET", "/thing?name=live-host", jude)), {
    name: "live-host",
    creds: live,
    permission: "yes",
  });
  refused(
    await call("GET", "/thing?name=crm", jude),
    404,
    "No thing named crm.",
  );
});

test("E4.16: the builder has none, until the user changes that permission", async () => {
  const otto = await tokenOf("otto", "otto-password-of-E4.16");
  refused(
    await call("GET", "/thing?name=live-host", otto),
    403,
    "Your level may not use live-host.",
  );
  const flows = ok(await call("GET", "/settings", olive)).flows as {
    name: string;
    permissions: Record<string, Record<string, string>>;
  }[];
  const typical = flows.find(({ name }) => name === "typical");
  assert.ok(typical);
  typical.permissions.builder["live-host"] = "read";
  ok(await call("POST", "/settings/flow", olive, typical));
  assert.deepEqual(ok(await call("GET", "/thing?name=live-host", otto)), {
    name: "live-host",
    creds: live,
    permission: "read",
  });
});
