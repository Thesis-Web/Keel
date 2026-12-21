// Section test of section 6 (E6.1 to E6.9): Keel wired to the person, the
// workers, Arch and git. It reads the page app/page/index.html and the five
// handler documents as files, reads the settings and the orders of the API as
// the owner and the machine of an account (`npm start`, `npm run account`),
// and runs the part (`npm run local`) on a git repo of a build with a remote
// of its own. It imports no module of app/, local/ or mcp/.
// No worker is alive here, and the test stands in for none (E0.3): the
// machine it plays answers start with a refusal. What only a person in a
// browser or a living worker shows is left to live judging: the page signed
// in and working its buttons, its Stop now question, its sayings, its view
// Settings and its turn check list (E6.1, E6.6, E6.7); a worker reaching
// Keel, Arch and git by its handler (E6.2 to E6.4); and the model put in the
// place of {model} for a headless (E6.8).
import { strict as assert } from "node:assert";
import {
  type ChildProcess,
  execFileSync,
  spawn,
  spawnSync,
} from "node:child_process";
import { randomBytes } from "node:crypto";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { after, before, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import * as ts from "typescript";

const root = resolve(__dirname, "../../..");
const scratch = mkdtempSync(join(tmpdir(), "keel-section-6-"));
const folder = (name: string): string => {
  const path = join(scratch, name);
  mkdirSync(path, { recursive: true });
  return path;
};
const data = folder("data");
const home = folder("home");
const handlers = folder("handlers");
const repo = folder("build-of-section-6");
const remote = folder("remote.git");

const read = (path: string): string => readFileSync(join(root, path), "utf8");
const roles = ["orch", "builder", "audit", "judge", "observer"];

type Heading = { level: number; title: string; at: number };

// The headings of a markdown document, outside its code fences.
function headings(lines: string[]): Heading[] {
  const found: Heading[] = [];
  let fenced = false;
  lines.forEach((line, at) => {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    if (fenced) return;
    const heading = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (heading)
      found.push({ level: heading[1].length, title: heading[2], at });
  });
  return found;
}

// The text of the section a heading opens, to the next heading of its level
// or above.
function section(path: string, title: string): string {
  const lines = read(path).split("\n");
  const all = headings(lines);
  const at = all.findIndex((heading) => heading.title === title);
  assert.notEqual(at, -1, `${path} has no section "${title}"`);
  const end = all
    .slice(at + 1)
    .find((heading) => heading.level <= all[at].level);
  return lines.slice(all[at].at + 1, end?.at ?? lines.length).join("\n");
}

test("section 6: each handler document opens with Reaching Keel, Reaching Arch and Reaching git, under the heading of its role", () => {
  for (const role of roles) {
    const path = `handlers/${role}.md`;
    const all = headings(read(path).split("\n"));
    assert.equal(all[0]?.title.toLowerCase(), role, path);
    const keel = all.findIndex(({ title }) => title === "Reaching Keel");
    const arch = all.findIndex(({ title }) => title === "Reaching Arch");
    const git = all.findIndex(({ title }) => title === "Reaching git");
    assert.equal(keel, 1, `${path}: Reaching Keel is not at the top`);
    assert.ok(
      arch > keel && git > arch,
      `${path}: the sections are out of order`,
    );
    const level = all[keel].level;
    assert.ok(
      level > all[0].level,
      `${path}: Reaching Keel is not under the heading of the role`,
    );
    for (const at of [arch, git]) assert.equal(all[at].level, level, path);
    assert.deepEqual(
      all
        .slice(keel + 1, git)
        .filter((heading) => heading.level <= level)
        .map(({ title }) => title),
      ["Reaching Arch"],
      path,
    );
  }
});

test("section 6: the three sections are the same, word for word, in the five documents", () => {
  for (const title of ["Reaching Keel", "Reaching Arch", "Reaching git"]) {
    const texts = roles.map((role) => section(`handlers/${role}.md`, title));
    for (const text of texts.slice(1)) assert.equal(text, texts[0], title);
  }
});

test("section 6: Reaching Keel gives the sign-in and each call a worker makes as one curl command on its variables", () => {
  const text = section("handlers/orch.md", "Reaching Keel");
  for (const word of [
    "KEEL_WORKER",
    "KEEL_ROLE",
    "KEEL_URL",
    "Your sign-in",
    "403",
  ]) {
    assert.ok(text.includes(word), `Reaching Keel does not name ${word}`);
  }
  for (const route of [
    "login",
    "say",
    "wait",
    "workers",
    "tokens",
    "said",
    "worker/start",
    "worker/kill",
    "sheet/new",
    "sheet/tick",
    "sheet",
    "sheet/commit",
    "git/push",
    "git/pushed",
    "git/pin",
    "git/pin-back",
    "manifold",
    "thing",
  ]) {
    const call = new RegExp(
      `curl\\b.*\\$\\{?KEEL_URL\\}?/api/${route}(?![\\w/-])`,
    );
    assert.ok(
      text
        .replace(/\\\n\s*/g, " ")
        .split("\n")
        .some((line) => call.test(line)),
      `Reaching Keel has no curl command for ${route}`,
    );
  }
});

test("section 6: Reaching Arch gives the reader of KEEL_ARCH_READ, its password in ARCH_PASS, and its commands", () => {
  const text = section("handlers/orch.md", "Reaching Arch");
  for (const word of ["KEEL_ARCH_READ", "ARCH_PASS", "--pass-env"]) {
    assert.ok(text.includes(word), `Reaching Arch does not name ${word}`);
  }
  for (const command of [
    "info",
    "first",
    "next",
    "line",
    "trail",
    "find",
    "verdicts",
  ]) {
    assert.match(
      text,
      new RegExp(`\\b${command}\\b`),
      `Reaching Arch has no ${command}`,
    );
  }
});

test("section 6: Reaching git asks Keel for the push and the pin", () => {
  const text = section("handlers/orch.md", "Reaching git");
  for (const door of ["git/push", "git/pin", "git/pin-back"]) {
    assert.ok(text.includes(door), `Reaching git does not name ${door}`);
  }
});

test("section 6: no handler document of the repo holds a sign-in", () => {
  for (const role of roles) {
    const all = headings(read(`handlers/${role}.md`).split("\n"));
    assert.ok(!all.some(({ title }) => title === "Your sign-in"), role);
  }
});

test("section 6: the page signs in, keeps the token in memory, and calls the routes of its buttons, its sayings, its Settings and its sheet", () => {
  const page = read("app/page/index.html");
  for (const text of [
    "Sign in",
    "Start",
    "Stop",
    "Stop now",
    "This kills every worker and loses the turn. Stop now?",
    "Settings",
    "Save as",
    "Use",
    "Bearer",
  ]) {
    assert.ok(page.includes(text), `the page has no ${text}`);
  }
  for (const route of [
    "login",
    "status",
    "build/start",
    "build/stop",
    "wait",
    "settings",
    "settings/signin",
    "settings/cancel",
    "settings/flow",
    "settings/use",
    "settings/thing",
    "settings/git",
    "settings/manifold",
    "settings/tests-first",
    "sheet",
    "sheet/edit",
  ]) {
    assert.match(
      page,
      new RegExp(`["'\`/]${route}(?![\\w/-])`),
      `the page calls no ${route}`,
    );
  }
  for (const seam of [
    "sign-in",
    "stack",
    "git",
    "handlers",
    "build",
    "watch",
  ]) {
    assert.ok(page.includes(seam), `the page shows no seam ${seam}`);
  }
  assert.match(
    page,
    /visibilitychange|focus/,
    "the page does not read status when it comes to the front",
  );
  assert.doesNotMatch(
    page,
    /localStorage|sessionStorage|document\.cookie/,
    "the token is not in memory only",
  );
  assert.doesNotMatch(page, /[?&]token=/, "the token is sent in an address");
  assert.doesNotMatch(page, /command center/i);
});

test("section 6: the type Flow has models, keyed by role", () => {
  const shapes = mkdtempSync(join(scratch, "shapes-"));
  const records = relative(shapes, join(root, "app/records.js"));
  const file = join(shapes, "models.ts");
  writeFileSync(
    file,
    [
      `import type { Flow } from ${JSON.stringify(records.startsWith(".") ? records : `./${records}`)};`,
      `type Same<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;`,
      `export const models: Same<Flow["models"], Record<string, string>> = true;`,
      "",
    ].join("\n"),
  );
  const program = ts.createProgram([file], {
    strict: true,
    noEmit: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    types: [],
    skipLibCheck: true,
  });
  assert.deepEqual(
    ts
      .getPreEmitDiagnostics(program)
      .map((diagnostic) =>
        ts.flattenDiagnosticMessageText(diagnostic.messageText, " "),
      ),
    [],
  );
});

type Body = Record<string, unknown>;
type Answer = { status: number; body: Body };

const user = "uma";
const password = randomBytes(12).toString("hex");
const passFile = join(scratch, "uma.pass");
writeFileSync(passFile, `${password}\n`, { mode: 0o600 });

type App = { child: ChildProcess; url: string };
let app: App;
let token = "";

function freePort(): Promise<number> {
  return new Promise((done) => {
    const probe = createServer().listen(0, "127.0.0.1", () => {
      const { port } = probe.address() as { port: number };
      probe.close(() => done(port));
    });
  });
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

async function startApp(): Promise<App> {
  const port = await freePort();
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
  let log = "";
  let ended = false;
  child.stdout.on("data", (chunk: Buffer) => (log += chunk.toString()));
  child.stderr.on("data", (chunk: Buffer) => (log += chunk.toString()));
  child.on("exit", () => (ended = true));
  const url = `http://127.0.0.1:${port}/keel`;
  for (let i = 0; i < 300; i += 1) {
    if (ended) throw new Error(`npm start ended:\n${log}`);
    try {
      if ((await fetch(`${url}/api/version`)).status === 200)
        return { child, url };
    } catch {
      // not listening yet
    }
    await sleep(100);
  }
  process.kill(-(child.pid as number), "SIGTERM");
  throw new Error(`npm start did not answer:\n${log}`);
}

async function call(
  method: "GET" | "POST",
  path: string,
  body?: unknown,
): Promise<Answer> {
  const headers: Record<string, string> = { authorization: `Bearer ${token}` };
  if (body !== undefined) headers["content-type"] = "application/json";
  const answer = await fetch(`${app.url}/api${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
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

// The stream of the machine of the account, and its replies (E4.1, E4.2).
class Machine {
  private readonly abort = new AbortController();
  private readonly queue: { name: string; data: Body }[] = [];
  private readonly waiters: { name: string; done: (data: Body) => void }[] = [];

  async open(): Promise<void> {
    const answer = await fetch(`${app.url}/api/local/stream`, {
      headers: { authorization: `Bearer ${token}` },
      signal: this.abort.signal,
    });
    assert.equal(answer.status, 200);
    void this.pump((answer.body as ReadableStream<Uint8Array>).getReader());
  }

  private async pump(
    reader: ReadableStreamDefaultReader<Uint8Array>,
  ): Promise<void> {
    const decoder = new TextDecoder();
    let held = "";
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) return;
        held += decoder.decode(value, { stream: true });
        let end: number;
        while ((end = held.search(/\r?\n\r?\n/)) !== -1) {
          const block = held.slice(0, end);
          held = held.slice(end).replace(/^\r?\n\r?\n/, "");
          let name = "message";
          let line = "";
          for (const part of block.split(/\r?\n/)) {
            if (part.startsWith("event:")) name = part.slice(6).trim();
            else if (part.startsWith("data:")) line = part.slice(5).trim();
          }
          if (line === "") continue;
          const data = JSON.parse(line) as Body;
          if (name === "list") {
            void this.reply({ ask: data.ask, ok: true, workers: [] });
            continue;
          }
          const waiter = this.waiters.findIndex((one) => one.name === name);
          if (waiter === -1) this.queue.push({ name, data });
          else this.waiters.splice(waiter, 1)[0].done(data);
        }
      }
    } catch {
      // the test closed it
    }
  }

  next(name: string): Promise<Body> {
    const queued = this.queue.findIndex((event) => event.name === name);
    if (queued !== -1)
      return Promise.resolve(this.queue.splice(queued, 1)[0].data);
    return new Promise((done) => this.waiters.push({ name, done }));
  }

  async reply(body: Body): Promise<void> {
    assert.equal((await call("POST", "/local/reply", body)).status, 200);
  }

  close(): void {
    this.abort.abort();
  }
}

const git = (cwd: string, ...args: string[]): string =>
  execFileSync("git", args, { cwd, encoding: "utf8" }).trim();

before(async () => {
  const made = spawnSync(
    "npm",
    ["run", "account", "--", user, "--pass-file", passFile],
    {
      cwd: root,
      env: { ...process.env, KEEL_DATA: data },
      encoding: "utf8",
    },
  );
  assert.equal(made.status, 0, `${made.stdout}${made.stderr}`);
  app = await startApp();
  const answer = await fetch(`${app.url}/api/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: user, password }),
  });
  assert.equal(answer.status, 200);
  token = ((await answer.json()) as { token: string }).token;
});

after(async () => {
  if (app) await stop(app.child);
  rmSync(scratch, { recursive: true, force: true });
});

test("section 6: the first flow gives each role its model, and start carries the model of the flow in force", async () => {
  const flow = (ok(await call("GET", "/settings")).flows as Body[]).find(
    ({ name }) => name === "typical",
  ) as Body & { models: Record<string, string> };
  assert.deepEqual(flow.models, {
    builder: "claude-opus-5-5",
    judge: "claude-fable-5-2",
    observer: "claude-opus-5-5",
    orch: "claude-sonnet-5-5",
    audit: "claude-sonnet-5-5",
  });

  const machine = new Machine();
  await machine.open();
  try {
    const start = async (role: string): Promise<Body> => {
      const asked = call("POST", "/worker/start", {
        role,
        handler: role,
        hydration: "section 6",
      });
      const event = await machine.next("start");
      await machine.reply({
        ask: event.ask,
        ok: false,
        error: "No headless here.",
      });
      assert.equal((await asked).status, 502);
      return event;
    };
    assert.equal((await start("builder")).model, "claude-opus-5-5");
    assert.equal((await start("orch")).model, "claude-sonnet-5-5");

    // A change of the model works at the next spin up of that role.
    ok(
      await call("POST", "/settings/flow", {
        ...flow,
        models: { ...flow.models, builder: "claude-sonnet-5-5" },
      }),
    );
    assert.equal((await start("builder")).model, "claude-sonnet-5-5");
    ok(await call("POST", "/settings/flow", flow));
  } finally {
    machine.close();
  }
});

test("section 6: the switch tests-first is on from the start, saved by its route, and carried by push", async () => {
  assert.equal(ok(await call("GET", "/settings")).testsFirst, true);
  ok(await call("POST", "/settings/tests-first", { on: false }));
  assert.equal(ok(await call("GET", "/settings")).testsFirst, false);
  ok(await call("POST", "/settings/git", { remote: "origin", branch: "main" }));

  const machine = new Machine();
  await machine.open();
  try {
    const commit = "c".repeat(64);
    const asked = call("POST", "/git/push", { commit });
    const event = await machine.next("push");
    assert.equal(event.commit, commit);
    assert.equal(event.testsFirst, false);
    await machine.reply({
      ask: event.ask,
      ok: true,
      accepted: false,
      output: "not pushed",
    });
    ok(await asked);
  } finally {
    machine.close();
  }
  ok(await call("POST", "/settings/tests-first", { on: true }));
  assert.equal(ok(await call("GET", "/settings")).testsFirst, true);
});

test("section 6: with tests-first off, the part pushes the commit to refs/keel/tests-first-off/<the full commit> as well as the branch", async () => {
  git(remote, "init", "--bare", "-q");
  git(repo, "init", "-q", "-b", "main");
  git(repo, "config", "user.name", "the user of section 6");
  git(repo, "config", "user.email", "section-6@keel.invalid");
  writeFileSync(join(repo, "README.md"), "The build of section 6.\n");
  git(repo, "add", "README.md");
  git(repo, "commit", "-q", "-m", "The first commit of the build");
  const commit = git(repo, "rev-parse", "HEAD");

  for (const role of roles) {
    writeFileSync(join(handlers, `${role}.md`), `# ${role}\n`);
  }
  const creds = join(scratch, "creds.json");
  writeFileSync(
    creds,
    JSON.stringify({
      arch: `http://127.0.0.1:${await freePort()}`,
      stack: "Keel",
      repo,
      agents: {},
    }),
    { mode: 0o600 },
  );
  ok(await call("POST", "/settings/git", { remote, branch: "main" }));
  ok(await call("POST", "/settings/tests-first", { on: false }));

  const part = spawn("npm", ["run", "local"], {
    cwd: root,
    env: {
      ...process.env,
      HOME: home,
      KEEL_URL: app.url,
      KEEL_USER: user,
      KEEL_PASS_FILE: passFile,
      KEEL_CREDS: creds,
      KEEL_HANDLERS: handlers,
      KEEL_HEADLESS: `keel-section-test-starts-no-headless -p "Read the file {prompt}." --settings {settings} --model {model}`,
      KEEL_SYSTEMD: "no",
    },
    detached: true,
  });
  let printed = "";
  part.stdout.on("data", (chunk: Buffer) => (printed += chunk.toString()));
  part.stderr.on("data", (chunk: Buffer) => (printed += chunk.toString()));
  try {
    const said = `Keel is connected as ${user}. Open ${app.url}/`;
    for (let i = 0; i < 300 && !printed.includes(said); i += 1)
      await sleep(100);
    assert.ok(printed.includes(said), printed);
    let connected = false;
    for (let i = 0; i < 100 && !connected; i += 1) {
      connected = ok(await call("GET", "/status")).connected === true;
      if (!connected) await sleep(100);
    }
    assert.ok(connected, "the part is not connected");

    const pushed = ok(await call("POST", "/git/push", { commit }));
    assert.equal(pushed.accepted, true, JSON.stringify(pushed));
    assert.equal(git(remote, "rev-parse", "refs/heads/main"), commit);
    assert.equal(
      git(remote, "rev-parse", `refs/keel/tests-first-off/${commit}`),
      commit,
    );
  } finally {
    await stop(part);
  }
});
