// Turn test of E2.3: app/api.ts holds the API the workers reach, every route
// under /keel/api/, and the version route is moved into it. Read in the file
// with the TypeScript compiler, and seen through `npm start` (E1.5). That it
// holds nothing that is not a route is left to the reading of the audit and
// the judge.
import { strict as assert } from "node:assert";
import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createServer } from "node:net";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import * as ts from "typescript";

const root = resolve(__dirname, "../../..");
const git = (...args: string[]): string =>
  execFileSync("git", args, { cwd: root, encoding: "utf8" });

// The texts a file writes in its code: its string and template literals.
function texts(path: string): string[] {
  const text = readFileSync(join(root, path), "utf8");
  const file = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
  const found: string[] = [];
  const visit = (node: ts.Node): void => {
    if (
      ts.isStringLiteralLike(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddle(node) ||
      ts.isTemplateTail(node)
    ) {
      found.push(node.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return found;
}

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

test("E2.3: app/api.ts is in git and not blank", () => {
  assert.equal(git("ls-files", "--", "app/api.ts").trim(), "app/api.ts");
  assert.notEqual(readFileSync(join(root, "app/api.ts"), "utf8").trim(), "");
});

test("E2.3: every route it holds is under /keel/api/, the version route among them", () => {
  const own = texts("app/api.ts");
  for (const one of own.filter((text) => text.startsWith("/"))) {
    assert.ok(
      one.startsWith("/keel/api/"),
      `a route not under /keel/api/: ${one}`,
    );
  }
  assert.ok(
    own.some((text) => /version/.test(text)),
    "app/api.ts holds no version route",
  );
});

test("E2.3: the version route is not left in app/server.ts", () => {
  assert.ok(!texts("app/server.ts").some((text) => /version/.test(text)));
});

test("E2.3: /keel/api/version answers the full commit of the build", async () => {
  const { child, url } = await start();
  try {
    const version = await fetch(`${url}/api/version`);
    assert.equal(version.status, 200);
    assert.match(
      version.headers.get("content-type") ?? "",
      /^application\/json/,
    );
    assert.deepEqual(await version.json(), {
      commit: git("rev-parse", "HEAD").trim(),
    });
  } finally {
    await stop(child);
  }
});
