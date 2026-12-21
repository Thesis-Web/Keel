// Turn test of E2.5: app/page/index.html is the page of the build stack, one
// HTML file with its styles and its script inside it, and app/server.ts
// serves it at /keel/ (seen through `npm start`, E1.5). The feel of the page
// (B2.2) is left to the judge's eyes.
import { strict as assert } from "node:assert";
import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createServer } from "node:net";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";

const root = resolve(__dirname, "../../..");
const path = "app/page/index.html";
const tracked = (folder: string): string[] =>
  execFileSync("git", ["ls-files", "--", folder], {
    cwd: root,
    encoding: "utf8",
  })
    .split("\n")
    .filter((line) => line !== "");

function freePort(): Promise<number> {
  return new Promise((done) => {
    const probe = createServer().listen(0, "127.0.0.1", () => {
      const { port } = probe.address() as { port: number };
      probe.close(() => done(port));
    });
  });
}

async function start(): Promise<{ child: ChildProcess; url: string }> {
  const port = await freePort();
  const child = spawn("npm", ["start"], {
    cwd: root,
    env: { ...process.env, KEEL_HOST: "127.0.0.1", KEEL_PORT: String(port) },
    detached: true,
  });
  let out = "";
  let ended = false;
  child.stdout.on("data", (chunk: Buffer) => (out += chunk.toString()));
  child.stderr.on("data", (chunk: Buffer) => (out += chunk.toString()));
  child.on("exit", () => (ended = true));
  const url = `http://127.0.0.1:${port}/keel`;
  for (let i = 0; i < 300; i += 1) {
    if (ended) throw new Error(`npm start ended:\n${out}`);
    try {
      await fetch(`${url}/`);
      return { child, url };
    } catch {
      await sleep(100);
    }
  }
  process.kill(-(child.pid as number), "SIGTERM");
  throw new Error(`npm start did not answer at ${url}/:\n${out}`);
}

function stop(child: ChildProcess): Promise<void> {
  return new Promise((done) => {
    if (child.exitCode !== null || child.signalCode !== null) {
      done();
      return;
    }
    child.on("exit", () => done());
    process.kill(-(child.pid as number), "SIGTERM");
  });
}

test("E2.5: app/page/ holds one file, index.html, in git and not blank", () => {
  assert.deepEqual(tracked("app/page/"), [path]);
  assert.notEqual(readFileSync(join(root, path), "utf8").trim(), "");
});

test("E2.5: its styles and its script are inside it", () => {
  const page = readFileSync(join(root, path), "utf8");
  assert.match(page, /<style[\s>]/i, "no styles inside the page");
  assert.match(page, /<script[\s>]/i, "no script inside the page");
  assert.doesNotMatch(page, /<script[^>]*\ssrc\s*=/i, "a script from a file");
  assert.doesNotMatch(
    page,
    /<link[^>]*rel\s*=\s*["']?stylesheet/i,
    "styles from a file",
  );
});

test("E2.5: app/server.ts serves it at /keel/", async () => {
  const { child, url } = await start();
  try {
    const page = await fetch(`${url}/`);
    assert.equal(page.status, 200);
    assert.match(page.headers.get("content-type") ?? "", /^text\/html/);
    assert.equal(await page.text(), readFileSync(join(root, path), "utf8"));
  } finally {
    await stop(child);
  }
});
