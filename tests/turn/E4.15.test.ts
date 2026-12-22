// Turn test of E4.15: the routes of the settings, whose door is settings:
// GET /keel/api/settings with the sign-ins under the account, the flows, the
// flow in use, the names of the things without their creds, the git setup and
// the manifold; signin for an agent and for a person who has their own
// account, with its refusals; cancel, which works on the next call; flow and
// use; thing; git; and manifold, which keeps the handlers seam and the build
// seam at own.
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

let olive = "";

before(async () => {
  account("olive", "olive-password-of-E4.15");
  account("otto", "otto-password-of-E4.15");
  account("pia", "pia-password-of-E4.15");
  await start();
  olive = await tokenOf("olive", "olive-password-of-E4.15");
});

after(async () => {
  await stop();
  rmSync(scratch, { recursive: true, force: true });
});

type Settings = {
  signIns: Record<string, unknown>[];
  flows: Record<string, unknown>[];
  use: string;
  things: string[];
  git: unknown;
  manifold: { seams: Record<string, unknown> };
};
const settings = async (): Promise<Settings> =>
  ok(await call("GET", "/settings", olive)) as unknown as Settings;

test("E4.15: GET settings answers the settings of the account, the things without their creds", async () => {
  ok(
    await call("POST", "/settings/thing", olive, {
      name: "db",
      creds: "DB=the-creds-of-E4.15",
    }),
  );
  const answer = await settings();
  assert.deepEqual(Object.keys(answer).sort(), [
    "flows",
    "git",
    "manifold",
    "signIns",
    "testsFirst",
    "things",
    "use",
  ]);
  assert.equal(answer.use, "typical");
  assert.deepEqual([...answer.things].sort(), [
    "arch",
    "db",
    "git",
    "keel",
    "live-host",
  ]);
  assert.ok(!JSON.stringify(answer).includes("the-creds-of-E4.15"));
  assert.ok(!answer.signIns.some(({ name }) => name === "otto"));
});

test("E4.15: signin makes an agent, and puts a person who has an account under the user", async () => {
  ok(
    await call("POST", "/settings/signin", olive, {
      name: "olive-judge",
      kind: "agent",
      level: "judge",
      password: "judge-password-of-E4.15",
    }),
  );
  ok(
    await call("POST", "/settings/signin", olive, {
      name: "otto",
      kind: "person",
      level: "observer",
    }),
  );
  const { signIns } = await settings();
  assert.deepEqual(
    signIns.find(({ name }) => name === "olive-judge"),
    {
      name: "olive-judge",
      kind: "agent",
      level: "judge",
      account: "olive",
      off: false,
    },
  );
  assert.deepEqual(
    signIns.find(({ name }) => name === "otto"),
    {
      name: "otto",
      kind: "person",
      level: "observer",
      account: "olive",
      off: false,
    },
  );
  ok(
    await call("POST", "/settings/signin", olive, {
      name: "olive-judge",
      kind: "agent",
      level: "audit",
      password: "judge-password-of-E4.15",
    }),
  );
  assert.equal(
    (await settings()).signIns.find(({ name }) => name === "olive-judge")
      ?.level,
    "audit",
  );
});

test("E4.15: signin refuses a name taken, a person with no account and a level the flow does not have", async () => {
  refused(
    await call("POST", "/settings/signin", olive, {
      name: "pia",
      kind: "agent",
      level: "judge",
      password: "pia-agent-password-of-E4.15",
    }),
    409,
    "The name pia is taken.",
  );
  refused(
    await call("POST", "/settings/signin", olive, {
      name: "nobody",
      kind: "person",
      level: "judge",
    }),
    404,
    "No account named nobody.",
  );
  refused(
    await call("POST", "/settings/signin", olive, {
      name: "olive-chief",
      kind: "agent",
      level: "chief",
      password: "chief-password-of-E4.15",
    }),
    400,
    "No level named chief.",
  );
});

test("E4.15: a cancel works on the next call, and the creds can be given back", async () => {
  const otto = await tokenOf("otto", "otto-password-of-E4.15");
  ok(await call("GET", "/status", otto));
  ok(
    await call("POST", "/settings/cancel", olive, { name: "otto", off: true }),
  );
  refused(await call("GET", "/status", otto), 401, "Sign in.");
  assert.equal(
    (await settings()).signIns.find(({ name }) => name === "otto")?.off,
    true,
  );
  ok(
    await call("POST", "/settings/cancel", olive, { name: "otto", off: false }),
  );
  ok(
    await call(
      "GET",
      "/status",
      await tokenOf("otto", "otto-password-of-E4.15"),
    ),
  );
});

test("E4.15: a flow saved under its name and put in force; the git setup; the seams", async () => {
  const typical = (await settings()).flows.find(
    ({ name }) => name === "typical",
  );
  ok(await call("POST", "/settings/flow", olive, { ...typical, name: "lean" }));
  ok(await call("POST", "/settings/use", olive, { name: "lean" }));
  assert.equal((await settings()).use, "lean");
  ok(
    await call("POST", "/settings/git", olive, {
      remote: "origin",
      branch: "main",
    }),
  );
  assert.deepEqual((await settings()).git, {
    remote: "origin",
    branch: "main",
  });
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
      seam: "sign-in",
      use: "plugged",
      app: "arch",
    }),
  );
  assert.deepEqual((await settings()).manifold.seams["sign-in"], {
    use: "plugged",
    app: "arch",
  });
});

test("E4.15: their door is settings", async () => {
  const otto = await tokenOf("otto", "otto-password-of-E4.15");
  refused(
    await call("GET", "/settings", otto),
    403,
    "Your level may not do this.",
  );
});
