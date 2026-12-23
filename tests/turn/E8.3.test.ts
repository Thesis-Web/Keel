// Turn test of E8.3: Keel is done when it is a build stack that can build a
// spec file and get an output that is correct and finished, and the last gate
// of this build is that: a real spec stack of the owner, one that was not
// made to try Keel, started from the page and built by Keel. That is shown
// live, by real headless on real models, and by no test (E0.3): no trial
// stack and no stand-in for a worker is made here. What the repo holds of it
// is the start from the page: the page that Keel serves holds the button
// Start, and the call behind it, build/start, is checked for its sign-in and
// goes to the machine of the user, so that it is refused with the text for no
// machine where none is connected.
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
const password = "olive-password-of-E8.3";

let app: ChildProcess | undefined;
let url = "";

before(async () => {
  // `npm run account` (E3.2), in the data folder of this test.
  const file = join(scratch, "olive.pass");
  writeFileSync(file, `${password}\n`, { mode: 0o600 });
  const made = spawnSync(
    "npm",
    ["run", "account", "--", "olive", "--pass-file", file],
    { cwd: root, env: { ...process.env, KEEL_DATA: data }, encoding: "utf8" },
  );
  assert.equal(made.status, 0, `${made.stdout}${made.stderr}`);

  // `npm start` with KEEL_DATA, ready once /keel/api/version answers.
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
    stdio: "ignore",
  });
  app = child;
  url = `http://127.0.0.1:${port}/keel`;
  for (let i = 0; i < 300 && child.exitCode === null; i += 1) {
    try {
      if ((await fetch(`${url}/api/version`)).status === 200) return;
    } catch {
      // not listening yet
    }
    await sleep(100);
  }
  throw new Error("npm start did not answer");
});

after(async () => {
  const child = app;
  await new Promise<void>((done) => {
    if (!child || child.exitCode !== null || child.signalCode !== null) {
      done();
      return;
    }
    child.on("exit", () => done());
    process.kill(-(child.pid as number), "SIGTERM");
  });
  rmSync(scratch, { recursive: true, force: true });
});

test("E8.3: a build is started from the page: the page Keel serves holds the button Start, and the call behind it is build/start", async () => {
  const page = await fetch(`${url}/`);
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.match(html, /<button\b[^>]*>\s*Start\b/);
  assert.ok(
    html.includes("/build/start"),
    "the page does not call build/start",
  );
});

test("E8.3: the start is the person's, and it goes to the machine of the user: with no sign-in it is refused, and with no machine connected it answers the text for no machine", async () => {
  const start = async (
    token?: string,
  ): Promise<{ status: number; body: unknown }> => {
    const answer = await fetch(`${url}/api/build/start`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(token === undefined ? {} : { authorization: `Bearer ${token}` }),
      },
      body: "{}",
    });
    return { status: answer.status, body: await answer.json() };
  };
  assert.deepEqual(await start(), { status: 401, body: { error: "Sign in." } });
  const login = await fetch(`${url}/api/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: "olive", password }),
  });
  assert.equal(login.status, 200);
  const { token } = (await login.json()) as { token: string };
  assert.deepEqual(await start(token), {
    status: 409,
    body: {
      error:
        "No machine is connected. Start the part of Keel on the machine first.",
    },
  });
});
