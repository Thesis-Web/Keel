// Turn test of E1.5: npm start runs one Node process, the compiled
// app/server.ts, on KEEL_HOST and KEEL_PORT or else 127.0.0.1 and 8795, and it
// answers under /keel/ and nowhere else.
import { strict as assert } from "node:assert";
import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { createServer } from "node:net";
import { resolve } from "node:path";
import { test } from "node:test";

const root = resolve(__dirname, "../../..");
const commit = execFileSync("git", ["rev-parse", "HEAD"], {
  cwd: root,
  encoding: "utf8",
}).trim();

type App = { child: ChildProcess; host: string; port: number };

// Starts `npm start` and resolves when the app says where it listens.
function start(env: Record<string, string>): Promise<App> {
  const base = { ...process.env };
  delete base.KEEL_HOST;
  delete base.KEEL_PORT;
  const child = spawn("npm", ["start"], {
    cwd: root,
    env: { ...base, ...env },
    detached: true,
  });
  return new Promise((done, fail) => {
    let out = "";
    child.stdout.on("data", (chunk: Buffer) => {
      out += chunk.toString();
      const at = /Keel listens on (\S+) port (\d+)/.exec(out);
      if (at) done({ child, host: at[1], port: Number(at[2]) });
    });
    child.stderr.on("data", (chunk: Buffer) => (out += chunk.toString()));
    child.on("exit", () => fail(new Error(`npm start ended:\n${out}`)));
  });
}

function stop(app: App): Promise<void> {
  return new Promise((done) => {
    app.child.on("exit", () => done());
    process.kill(-(app.child.pid as number), "SIGTERM");
  });
}

function freePort(): Promise<number> {
  return new Promise((done) => {
    const probe = createServer().listen(0, "127.0.0.1", () => {
      const { port } = probe.address() as { port: number };
      probe.close(() => done(port));
    });
  });
}

test("E1.5: it listens on KEEL_HOST and KEEL_PORT", async () => {
  const port = await freePort();
  const app = await start({ KEEL_HOST: "0.0.0.0", KEEL_PORT: String(port) });
  try {
    assert.equal(app.host, "0.0.0.0");
    assert.equal(app.port, port);
    const page = await fetch(`http://127.0.0.1:${port}/keel/`);
    assert.equal(page.status, 200);
  } finally {
    await stop(app);
  }
});

test("E1.5: without them it listens on 127.0.0.1 and 8795, under /keel/ only", async () => {
  const app = await start({});
  const url = (path: string): string => `http://127.0.0.1:8795${path}`;
  try {
    assert.equal(app.host, "127.0.0.1");
    assert.equal(app.port, 8795);

    const page = await fetch(url("/keel/"));
    assert.equal(page.status, 200);
    assert.match(page.headers.get("content-type") ?? "", /^text\/html/);
    assert.match(await page.text(), />Keel</);

    const version = await fetch(url("/keel/api/version"));
    assert.equal(version.status, 200);
    assert.match(
      version.headers.get("content-type") ?? "",
      /^application\/json/,
    );
    assert.deepEqual(await version.json(), { commit });
    assert.match(commit, /^([0-9a-f]{40}|[0-9a-f]{64})$/);

    for (const path of ["/", "/keel", "/keelx/", "/api/version", "/keel/api"]) {
      assert.equal((await fetch(url(path))).status, 404, path);
    }
  } finally {
    await stop(app);
  }
});
