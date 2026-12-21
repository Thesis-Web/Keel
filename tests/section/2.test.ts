// Section test of section 2 (E2.1 to E2.11): the repo Keel laid out in its
// seven folders, with the files the lines of the section name. It reaches the
// build as a user does, by the files of the repo, `npm start` and the routes
// /keel/ and /keel/api/version, and imports no module of app/, local/ or mcp/.
// What it does not show here, and leaves to live judging: that
// arch-reader/arch-read.mjs is the file Arch gives, unchanged, and that the
// same file is committed to the repo arch-reader-app (E2.10).
import { strict as assert } from "node:assert";
import { type ChildProcess, execFileSync, spawn } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { createServer } from "node:net";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import { ESLint } from "eslint";
import * as ts from "typescript";

const root = resolve(__dirname, "../../..");
const git = (...args: string[]): string =>
  execFileSync("git", args, { cwd: root, encoding: "utf8" });
const tracked = (path: string): string[] =>
  git("ls-files", "--", path)
    .split("\n")
    .filter((line) => line !== "");
const read = (path: string): string => readFileSync(join(root, path), "utf8");

// A4: what Arch counts as a mark of work not done.
const marks =
  /TODO|FIXME|TBD|not implemented|NotImplemented|unimplemented!|todo!\(|\bstub(bed)?\b|placeholder (code|function|implementation|body|value)/i;

function heldAndNotBlank(path: string): void {
  assert.deepEqual(tracked(path), [path], `${path} is not in git`);
  assert.notEqual(read(path).trim(), "", `${path} is blank`);
}

// A file of the code of Keel: in git, not blank and not a stub.
function code(path: string): void {
  heldAndNotBlank(path);
  assert.doesNotMatch(read(path), marks, `${path} is a stub`);
}

function source(path: string): ts.SourceFile {
  return ts.createSourceFile(path, read(path), ts.ScriptTarget.Latest, true);
}

// The modules a file imports: import and export from, require and import().
function imports(path: string): string[] {
  const found: string[] = [];
  const visit = (node: ts.Node): void => {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      found.push(node.moduleSpecifier.text);
    }
    if (
      ts.isCallExpression(node) &&
      (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
        (ts.isIdentifier(node.expression) &&
          node.expression.text === `require`)) &&
      node.arguments.length > 0 &&
      ts.isStringLiteralLike(node.arguments[0])
    ) {
      found.push(node.arguments[0].text);
    }
    ts.forEachChild(node, visit);
  };
  visit(source(path));
  return found;
}

// The texts a file writes in its code: its string and template literals.
function texts(path: string): string[] {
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
  visit(source(path));
  return found;
}

// Whether a module name is ./<file> of the same folder.
const sibling = (name: string, file: string): boolean =>
  [`./${file}`, `./${file}.js`, `./${file}.ts`].includes(name);

type App = { child: ChildProcess; url: string };

function freePort(): Promise<number> {
  return new Promise((done) => {
    const probe = createServer().listen(0, "127.0.0.1", () => {
      const { port } = probe.address() as { port: number };
      probe.close(() => done(port));
    });
  });
}

// `npm start` on a free port (E1.5), ready once /keel/api/version answers.
async function start(): Promise<App> {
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
      if ((await fetch(`${url}/api/version`)).status === 200) {
        return { child, url };
      }
    } catch {
      // not listening yet
    }
    await sleep(100);
  }
  process.kill(-(child.pid as number), "SIGTERM");
  throw new Error(`npm start did not answer at ${url}/api/version:\n${out}`);
}

function stop(app: App): Promise<void> {
  return new Promise((done) => {
    if (app.child.exitCode !== null || app.child.signalCode !== null) {
      done();
      return;
    }
    app.child.on("exit", () => done());
    process.kill(-(app.child.pid as number), "SIGTERM");
  });
}

test("section 2: the seven folders are at the top of the repo, each in git", () => {
  for (const folder of [
    "app",
    "local",
    "mcp",
    "handlers",
    "arch-reader",
    "deploy",
    "log",
  ]) {
    assert.ok(tracked(`${folder}/`).length > 0, `${folder}/ is not in git`);
  }
});

// The code of Keel is kept in the seven folders and nowhere else. Left out:
// what section 1 put in the repo, tests/ and ci/, and at the top the files
// of ESLint and Prettier (E1.4, and E2.10's leaving arch-reader/ out).
test("section 2: no code of Keel is outside the seven folders", () => {
  const seven = /^(app|local|mcp|handlers|arch-reader|deploy|log)\//;
  const sectionOne = /^(tests|ci)\//;
  const config =
    /^(eslint\.config|prettier\.config|\.prettierrc)\.(js|mjs|cjs|ts)$/;
  assert.deepEqual(
    tracked(".").filter(
      (path) =>
        /\.(ts|mts|cts|js|mjs|cjs|html)$/.test(path) &&
        !seven.test(path) &&
        !sectionOne.test(path) &&
        !config.test(path),
    ),
    [],
  );
});

test("section 2: dist/ and node_modules/ are kept out of the git", () => {
  assert.deepEqual(tracked("dist/"), []);
  assert.deepEqual(tracked("node_modules/"), []);
  for (const path of ["dist", "node_modules"]) {
    git("check-ignore", "-q", path);
  }
});

test("section 2: app/server.ts starts the web app and hands /keel/api/ to app/api.ts", () => {
  code("app/server.ts");
  assert.ok(
    imports("app/server.ts").some((name) => sibling(name, "api")),
    "app/server.ts does not import app/api.ts",
  );
  const own = texts("app/server.ts");
  assert.ok(
    !own.some((text) => /version/.test(text)),
    "app/server.ts still holds the version route",
  );
  assert.ok(
    !own.some((text) => /<html|<!doctype/i.test(text)),
    "app/server.ts still holds the page",
  );
});

test("section 2: app/api.ts holds the routes, the version route among them", () => {
  code("app/api.ts");
  assert.ok(
    texts("app/api.ts").some((text) => /version/.test(text)),
    "app/api.ts holds no version route",
  );
});

test("section 2: app/router.ts imports nothing from app/api.ts or app/server.ts", () => {
  code("app/router.ts");
  assert.deepEqual(
    imports("app/router.ts").filter(
      (name) => sibling(name, "api") || sibling(name, "server"),
    ),
    [],
  );
});

test("section 2: app/page/index.html is the page, one file with its styles and its script inside it", () => {
  heldAndNotBlank("app/page/index.html");
  assert.deepEqual(tracked("app/page/"), ["app/page/index.html"]);
  const page = read("app/page/index.html");
  assert.match(page, /<style[\s>]/i);
  assert.match(page, /<script[\s>]/i);
  assert.doesNotMatch(page, /<script[^>]*\ssrc\s*=/i);
  assert.doesNotMatch(page, /<link[^>]*rel\s*=\s*["']?stylesheet/i);
});

test("section 2: npm start serves the page at /keel/ and the version route under /keel/api/", async () => {
  const app = await start();
  try {
    const page = await fetch(`${app.url}/`);
    assert.equal(page.status, 200);
    assert.match(page.headers.get("content-type") ?? "", /^text\/html/);
    assert.equal(await page.text(), read("app/page/index.html"));

    const version = await fetch(`${app.url}/api/version`);
    assert.equal(version.status, 200);
    const commit = git("rev-parse", "HEAD").trim();
    assert.deepEqual(await version.json(), { commit });
  } finally {
    await stop(app);
  }
});

test("section 2: local/main.ts, local/headless.ts and mcp/adapter.ts are there", () => {
  for (const path of ["local/main.ts", "local/headless.ts", "mcp/adapter.ts"]) {
    code(path);
  }
});

test("section 2: handlers/ holds one document for each role, headed with its name", () => {
  const roles = ["orch", "builder", "audit", "judge", "observer"];
  const documents = readdirSync(join(root, "handlers"))
    .filter((name) => name.endsWith(".md"))
    .sort();
  assert.deepEqual(documents, roles.map((role) => `${role}.md`).sort());
  for (const role of roles) {
    const path = `handlers/${role}.md`;
    heldAndNotBlank(path);
    const first = read(path)
      .split("\n")
      .find((line) => line.trim() !== "");
    const heading = /^#+\s+(.+?)\s*#*\s*$/.exec(first ?? "");
    assert.ok(heading, `${path} does not begin with a heading`);
    assert.equal(heading[1].toLowerCase(), role, `${path}: ${first}`);
  }
});

test("section 2: arch-reader/arch-read.mjs is there with its git tree section, left out of ESLint and Prettier", async () => {
  const path = "arch-reader/arch-read.mjs";
  heldAndNotBlank(path);
  const reader = read(path);
  for (const command of [
    "code-sync",
    "code-pins",
    "code-pin",
    "code-unpin",
    "code-file",
    "code-write",
  ]) {
    assert.ok(reader.includes(command), `${path} has no ${command}`);
  }
  assert.match(reader, /["'`]code["'`]/, `${path} has no command code`);

  const eslint = new ESLint({ cwd: root });
  assert.equal(await eslint.isPathIgnored(join(root, path)), true);
  const info = JSON.parse(
    execFileSync(
      join(root, "node_modules/.bin/prettier"),
      ["--file-info", path],
      { cwd: root, encoding: "utf8" },
    ),
  ) as { ignored: boolean };
  assert.equal(info.ignored, true);
});

test("section 2: log/gap-and-contra-diff.md is the gap and contra-diff log, in git", () => {
  const path = "log/gap-and-contra-diff.md";
  assert.deepEqual(tracked(path), [path]);
});
