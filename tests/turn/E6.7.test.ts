// Turn test of E6.7: the turn check list wired into the page. Under the
// workers the page shows the newest sheet: its turn, its block, and one row
// for each task with its role and its tick, the time and the worker where it
// is ticked. It reads the sheet when it reads status. The user edits it there,
// adding a task, taking one away or clearing a tick, saved with sheet/edit; a
// worker writes nothing on it but its tick, and the page ticks nothing. Here
// the page is read as a file, and an edit of the kind the page makes, the
// newest sheet with a task added and one taken away, is saved with sheet/edit
// to the web app started locally and read back. A tick, which only a living
// worker makes, and the page worked in a browser are left to live judging
// (A7).
import { strict as assert } from "node:assert";
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { after, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";

const root = resolve(__dirname, "../../..");
const scratch = mkdtempSync(join(tmpdir(), "keel-turn-"));
const page = readFileSync(join(root, "app/page/index.html"), "utf8");
const script =
  /<script\b[^>]*>([\s\S]*?)<\/script>/.exec(page)?.[1] ?? assert.fail();

// The functions of the script, each as its text.
const functions = script
  .split(/\n(?=[ \t]*(?:async\s+)?function\s+\w+)/)
  .filter((part) => /^\s*(async\s+)?function\s+\w+/.test(part));

test("E6.7: the turn check list is under the workers", () => {
  const workers = page.indexOf('id="workers"');
  const sheet = page.indexOf('id="sheet"');
  assert.ok(workers !== -1 && sheet > workers, "no sheet under the workers");
});

test("E6.7: the page reads the sheet when it reads status", () => {
  const reading = functions.filter((one) => /["'`/]status["'`]/.test(one));
  assert.ok(reading.length > 0, "the page reads no status");
  for (const one of reading) {
    assert.match(one, /["'`/]sheet["'`?]/, "status is read without the sheet");
  }
});

test("E6.7: the page shows the turn, the block, and each task with its role, its tick, the time and the worker", () => {
  for (const field of [".turn", ".block", ".role", ".task", ".ticked", ".by"]) {
    assert.ok(script.includes(field), `the sheet shows no ${field}`);
  }
});

test("E6.7: the user adds a task, takes one away or clears a tick, saved with sheet/edit; the page ticks nothing", () => {
  assert.match(script, /["'`/]sheet\/edit["'`]/);
  assert.match(script, /ticked:\s*null/, "no tick is cleared");
  assert.match(script, /\.splice\(|\.filter\(/, "no task is taken away");
  assert.match(script, /\.push\(/, "no task is added");
  assert.doesNotMatch(script, /sheet\/tick/, "the page ticks");
});

function freePort(): Promise<number> {
  return new Promise((done) => {
    const probe = createServer().listen(0, "127.0.0.1", () => {
      const { port } = probe.address() as { port: number };
      probe.close(() => done(port));
    });
  });
}

let child: ChildProcess | null = null;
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

test("E6.7: an edit of the newest sheet, a task added and one taken away, is saved with sheet/edit and read back", async () => {
  const data = join(scratch, "data");
  const password = randomBytes(12).toString("hex");
  const passFile = join(scratch, "uma.pass");
  writeFileSync(passFile, `${password}\n`, { mode: 0o600 });
  const made = spawnSync(
    "npm",
    ["run", "account", "--", "uma", "--pass-file", passFile],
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
  const url = `http://127.0.0.1:${port}/keel/api`;
  for (let i = 0; i < 300; i += 1) {
    try {
      if ((await fetch(`${url}/version`)).status === 200) break;
    } catch {
      // not listening yet
    }
    await sleep(100);
  }
  const signedIn = await fetch(`${url}/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: "uma", password }),
  });
  assert.equal(signedIn.status, 200);
  const { token } = (await signedIn.json()) as { token: string };
  const call = async (
    method: string,
    path: string,
    body?: unknown,
  ): Promise<{ status: number; body: Record<string, unknown> }> => {
    const answer = await fetch(`${url}${path}`, {
      method,
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return {
      status: answer.status,
      body: (await answer.json()) as Record<string, unknown>,
    };
  };

  assert.equal(
    (await call("POST", "/sheet/new", { block: "E6.7" })).status,
    200,
  );
  const status = await call("GET", "/status");
  assert.equal(status.body.turn, 1);
  const read = await call("GET", "/sheet");
  assert.equal(read.status, 200);
  type Task = {
    role: string;
    task: string;
    ticked: string | null;
    by: string | null;
  };
  const sheet = read.body as { turn: number; block: string; tasks: Task[] };
  const edited = {
    ...sheet,
    tasks: [
      ...sheet.tasks.slice(1),
      {
        role: "builder",
        task: "a task the user added",
        ticked: null,
        by: null,
      },
    ],
  };
  assert.equal((await call("POST", "/sheet/edit", edited)).status, 200);
  assert.deepEqual((await call("GET", "/sheet")).body, edited);
});
