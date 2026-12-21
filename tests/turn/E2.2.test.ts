// Turn test of E2.2: app/server.ts holds the start of the web app and nothing
// else: it listens, serves the page, and hands every path under /keel/api/ to
// app/api.ts. Read in the file with the TypeScript compiler, and seen through
// `npm start` (E1.5) on a free port.
import { strict as assert } from "node:assert";
import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createServer } from "node:net";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import * as ts from "typescript";

const root = resolve(__dirname, "../../..");
const path = "app/server.ts";
const text = readFileSync(join(root, path), "utf8");
const file = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);

// The module names the file takes in, and the texts it writes.
const modules: string[] = [];
const texts: string[] = [];
const visit = (node: ts.Node): void => {
  if (
    ts.isImportDeclaration(node) &&
    ts.isStringLiteral(node.moduleSpecifier)
  ) {
    modules.push(node.moduleSpecifier.text);
  } else if (
    ts.isStringLiteralLike(node) ||
    ts.isTemplateHead(node) ||
    ts.isTemplateMiddle(node) ||
    ts.isTemplateTail(node)
  ) {
    texts.push(node.text);
  }
  ts.forEachChild(node, visit);
};
visit(file);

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

test("E2.2: app/server.ts is in git and takes app/api.ts in", () => {
  const listed = execFileSync("git", ["ls-files", "--", path], {
    cwd: root,
    encoding: "utf8",
  });
  assert.equal(listed.trim(), path);
  assert.ok(
    modules.some((name) => ["./api", "./api.js", "./api.ts"].includes(name)),
    `${path} does not import app/api.ts`,
  );
});

test("E2.2: app/server.ts holds no route of the API and not the page", () => {
  for (const one of texts) {
    assert.ok(
      !one.startsWith("/keel/api/") || one === "/keel/api/",
      `${path} holds the route ${one}`,
    );
    assert.doesNotMatch(one, /version/, `${path} holds the version route`);
    assert.doesNotMatch(one, /<html|<!doctype|<body/i, `${path} holds HTML`);
  }
});

test("E2.2: it listens, serves the page at /keel/, and /keel/api/version is answered", async () => {
  const { child, url } = await start();
  try {
    const page = await fetch(`${url}/`);
    assert.equal(page.status, 200);
    assert.match(page.headers.get("content-type") ?? "", /^text\/html/);
    const version = await fetch(`${url}/api/version`);
    assert.equal(version.status, 200);
    const commit = execFileSync("git", ["rev-parse", "HEAD"], {
      cwd: root,
      encoding: "utf8",
    }).trim();
    assert.deepEqual(await version.json(), { commit });
  } finally {
    await stop(child);
  }
});
