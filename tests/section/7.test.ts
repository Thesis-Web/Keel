// Section test of section 7 (E7.1 to E7.24): the page, the MCP adapter and
// the handlers. It reads the page and the handler documents as files, runs
// the MCP adapter with `npm run mcp` and speaks MCP to it over stdio against
// the web app (`npm start`, `npm run account`), and runs the part
// (`npm run local`) to see the copy of the Arch handler at begin. It imports
// no module of app/, local/ or mcp/.
// No worker is alive here, and the test stands in for none (E0.3). What only
// a person in a browser or a living worker shows is left to live judging: the
// look of the page and its tree read from Arch (E7.1), a worker using the
// tools (E7.2), what each handler makes its worker do (E7.3 to E7.22,
// E7.24), and that handlers/arch/ holds the four documents as Arch gives
// them, unchanged (E7.23).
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
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { after, before, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";

const root = resolve(__dirname, "../../..");
const scratch = mkdtempSync(join(tmpdir(), "keel-section-7-"));
const folder = (name: string): string => {
  const path = join(scratch, name);
  mkdirSync(path, { recursive: true });
  return path;
};
const data = folder("data");
const home = folder("home");
const state = folder("home/.local/state");
const handlers = folder("handlers");
const repo = folder("build-of-section-7");

const read = (path: string): string => readFileSync(join(root, path), "utf8");
const roles = ["orch", "builder", "audit", "judge", "observer"];

type Heading = { level: number; title: string; at: number };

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

function section(path: string, title: string): string {
  const lines = read(path).split("\n");
  const all = headings(lines);
  const at = all.findIndex((heading) => heading.title === title);
  assert.notEqual(at, -1, `${path} has no part "${title}"`);
  const end = all
    .slice(at + 1)
    .find((heading) => heading.level <= all[at].level);
  return lines.slice(all[at].at + 1, end?.at ?? lines.length).join("\n");
}

function names(path: string, text: string, words: string[]): void {
  for (const word of words) {
    assert.ok(
      text.toLowerCase().includes(word.toLowerCase()),
      `${path} does not name ${word}`,
    );
  }
}

// The parts of each handler after the sections that are the same in all
// five, with words their lines name.
const parts: Record<string, [string, string[]][]> = {
  orch: [
    ["First orch", ["Your sign-in", "second orch", "observer"]],
    ["The block", ["expected output", "live act", "common sense"]],
    ["The turn", ["sheet/new", "audit", "judge"]],
    ["On correct", ["flag"]],
    [
      "On any other verdict",
      ["git/pin-back", "provenance", "permission of the owner"],
    ],
    ["Handoff", ["other orch"]],
    ["Who starts whom", ["worker/kill", "workers"]],
    ["The observer hands off to you", ["observer"]],
    ["Stop", ["stop"]],
    ["The person", ["pins"]],
  ],
  builder: [
    ["Your block", ["Spec:", "code-pin"]],
    ["When the line is not enough", ["gap and contra-diff log"]],
  ],
  audit: [
    ["The commit", ["git/push", "pins"]],
    ["Until the judge is done", ["judge"]],
  ],
  judge: [
    [
      "The verdict",
      [
        "git/pushed",
        "git/pin",
        "regression",
        "progression",
        "correct",
        "superseded",
        "wrong",
      ],
    ],
    ["Which one wins", ["git/pin-back"]],
  ],
  observer: [
    ["What you watch", ["workers", "said", "sheet"]],
    ["Your turn", ["sheet/commit", "tokens"]],
    ["When orchs die", ["worker/kill"]],
  ],
};

test("section 7: Every worker follows Reaching git, the same in the five handler documents", () => {
  const texts = roles.map((role) => {
    const path = `handlers/${role}.md`;
    const all = headings(read(path).split("\n"));
    const git = all.findIndex(({ title }) => title === "Reaching git");
    const every = all.findIndex(({ title }) => title === "Every worker");
    assert.ok(git !== -1 && every !== -1, path);
    assert.equal(all[every].level, all[git].level, path);
    assert.deepEqual(
      all
        .slice(git + 1, every)
        .filter((heading) => heading.level <= all[git].level)
        .map(({ title }) => title),
      [],
      `${path}: Every worker does not follow Reaching git`,
    );
    return section(path, "Every worker");
  });
  for (const text of texts.slice(1)) assert.equal(text, texts[0]);
  names("Every worker", texts[0], ["one turn", "tick"]);
});

test("section 7: Reaching Keel ends with the tools of the MCP adapter, the same in the five", () => {
  const texts = roles.map((role) =>
    section(`handlers/${role}.md`, "Reaching Keel"),
  );
  for (const text of texts.slice(1)) assert.equal(text, texts[0]);
  const paragraphs = texts[0].trim().split(/\n\s*\n/);
  assert.match(paragraphs[paragraphs.length - 1], /tool/i);
});

test("section 7: each handler document holds the parts of its role, after the sections the five share", () => {
  for (const [role, own] of Object.entries(parts)) {
    const path = `handlers/${role}.md`;
    const all = headings(read(path).split("\n"));
    const every = all.findIndex(({ title }) => title === "Every worker");
    for (const [title, words] of own) {
      const at = all.findIndex((heading) => heading.title === title);
      assert.ok(
        at > every,
        `${path}: the part "${title}" is not after Every worker`,
      );
      const text = section(path, title);
      assert.notEqual(text.trim(), "", `${path}: "${title}" is empty`);
      names(`${path}: ${title}`, text, words);
    }
  }
  // E3.7: the table of the five words to the four of Arch is wording of the
  // handler of the judge.
  names("handlers/judge.md", read("handlers/judge.md"), [
    "pass",
    "progress",
    "fail",
  ]);
});

test("section 7: the page shows the keys of its three buttons, the way to Settings, and its tree or the text in its place", () => {
  const page = read("app/page/index.html");
  assert.match(page, /Shift\s*\+\s*X/, "the page shows no key Shift+X");
  for (const text of [
    "Start",
    "Stop",
    "Stop now",
    "Settings",
    "Sign in to Arch with the same user name and password to see the tree.",
    "vscode://file/",
  ]) {
    assert.ok(page.includes(text), `the page has no ${text}`);
  }
  assert.match(page, />\s*Keel\s*</, "the page does not show the name Keel");
});

test("section 7: handlers/arch/ holds the four Arch handlers, in git, left out of Prettier", () => {
  const four = [
    "ARCH-HANDLER.md",
    "AUDIT-HANDLER.md",
    "BUILDER-HANDLER.md",
    "JUDGE-HANDLER.md",
  ];
  const tracked = execFileSync("git", ["ls-files", "--", "handlers/arch/"], {
    cwd: root,
    encoding: "utf8",
  })
    .split("\n")
    .filter((line) => line !== "")
    .sort();
  assert.deepEqual(
    tracked,
    four.map((name) => `handlers/arch/${name}`),
  );
  for (const name of four) {
    const path = `handlers/arch/${name}`;
    assert.notEqual(read(path).trim(), "", `${path} is blank`);
    const info = JSON.parse(
      execFileSync(
        join(root, "node_modules/.bin/prettier"),
        ["--file-info", path],
        {
          cwd: root,
          encoding: "utf8",
        },
      ),
    ) as { ignored: boolean };
    assert.equal(info.ignored, true, `${path} is not left out of Prettier`);
  }
});

test("section 7: npm run mcp runs dist/mcp/adapter.js, with the MCP SDK", () => {
  const manifest = JSON.parse(read("package.json")) as {
    scripts: Record<string, string>;
    dependencies?: Record<string, string>;
  };
  assert.match(manifest.scripts.mcp ?? "", /dist\/mcp\/adapter\.js/);
  assert.ok(
    manifest.dependencies?.["@modelcontextprotocol/sdk"],
    "no dependency @modelcontextprotocol/sdk",
  );
});

type Body = Record<string, unknown>;

const user = "vera";
const password = randomBytes(12).toString("hex");
const passFile = join(scratch, "vera.pass");
writeFileSync(passFile, `${password}\n`, { mode: 0o600 });

type App = { child: ChildProcess; url: string };
let app: App;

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
});

after(async () => {
  if (app) await stop(app.child);
  rmSync(scratch, { recursive: true, force: true });
});

// A client of MCP over the stdio of `npm run mcp`: one JSON-RPC message a line.
class Mcp {
  readonly child: ChildProcess;
  private held = "";
  private next = 1;
  private readonly pending = new Map<number, (message: Body) => void>();
  printed = "";

  constructor() {
    this.child = spawn("npm", ["run", "mcp"], {
      cwd: root,
      env: { ...process.env, KEEL_URL: app.url },
      detached: true,
    });
    this.child.stdout?.on("data", (chunk: Buffer) => {
      this.held += chunk.toString();
      let end: number;
      while ((end = this.held.indexOf("\n")) !== -1) {
        const line = this.held.slice(0, end).trim();
        this.held = this.held.slice(end + 1);
        if (!line.startsWith("{")) continue;
        const message = JSON.parse(line) as Body;
        const done = this.pending.get(message.id as number);
        if (done) {
          this.pending.delete(message.id as number);
          done(message);
        }
      }
    });
    this.child.stderr?.on(
      "data",
      (chunk: Buffer) => (this.printed += chunk.toString()),
    );
  }

  async request(method: string, params: Body): Promise<Body> {
    const id = this.next++;
    const answer = new Promise<Body>((done) => this.pending.set(id, done));
    this.child.stdin?.write(
      `${JSON.stringify({ jsonrpc: "2.0", id, method, params })}\n`,
    );
    const message = await Promise.race([
      answer,
      sleep(30000, null, { ref: false }),
    ]);
    assert.ok(message, `no answer to ${method}:\n${this.printed}`);
    assert.equal(message.error, undefined, JSON.stringify(message.error));
    return message.result as Body;
  }

  notify(method: string): void {
    this.child.stdin?.write(`${JSON.stringify({ jsonrpc: "2.0", method })}\n`);
  }

  // A tool called: the text it gives back.
  async tool(name: string, args: Body): Promise<string> {
    const result = await this.request("tools/call", { name, arguments: args });
    const content = result.content as { type: string; text: string }[];
    return content.map(({ text }) => text).join("");
  }
}

test("section 7: the MCP adapter gives one tool for each call a worker makes, and each makes that call", async () => {
  // keel_login takes no field: the adapter reads the user name and the
  // password of KEEL_ROLE from $KEEL_HANDLERS/$KEEL_ROLE.md (the architect,
  // 07:35 and 08:01 UTC 12-22). Here that is orch.md of a scratch folder.
  const copies = folder("copies-of-the-adapter");
  writeFileSync(
    join(copies, "orch.md"),
    `orch user: ${user}\norch password: ${password}\n`,
    { mode: 0o600 },
  );
  const kept = {
    KEEL_HANDLERS: process.env.KEEL_HANDLERS,
    KEEL_ROLE: process.env.KEEL_ROLE,
  };
  Object.assign(process.env, { KEEL_HANDLERS: copies, KEEL_ROLE: "orch" });
  const mcp = new Mcp();
  for (const [key, value] of Object.entries(kept)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  try {
    await mcp.request("initialize", {
      protocolVersion: "2025-06-18",
      capabilities: {},
      clientInfo: { name: "the section test of section 7", version: "1" },
    });
    mcp.notify("notifications/initialized");
    const listed = await mcp.request("tools/list", {});
    const tools = (listed.tools as { name: string }[])
      .map(({ name }) => name)
      .sort();
    assert.deepEqual(
      tools,
      [
        "keel_login",
        "keel_say",
        "keel_wait",
        "keel_workers",
        "keel_tokens",
        "keel_status",
        "keel_said",
        "keel_worker_start",
        "keel_worker_kill",
        "keel_sheet_new",
        "keel_sheet_tick",
        "keel_sheet",
        "keel_sheet_commit",
        "keel_git_push",
        "keel_git_pushed",
        "keel_git_pin",
        "keel_git_pin_back",
        "keel_thing",
      ].sort(),
    );

    const answer = await mcp.tool("keel_login", {});
    const signedIn = JSON.parse(answer) as Body;
    assert.equal(signedIn.level, "owner");
    assert.ok(!("token" in signedIn), "keel_login gives back the token");
    assert.ok(!answer.includes(password), "keel_login gives back the password");
    assert.ok(
      !JSON.stringify(listed).includes(password),
      "the tools/list answer holds the password",
    );
    const status = JSON.parse(await mcp.tool("keel_status", {})) as Body;
    assert.equal(status.connected, false);
    assert.deepEqual(status.workers, []);
    assert.match(
      await mcp.tool("keel_say", { kind: "shout", to: "orch", text: "x" }),
      /kind is flag or nudge\./,
    );
    assert.deepEqual(
      JSON.parse(
        await mcp.tool("keel_say", {
          kind: "nudge",
          to: "orch",
          text: "from the adapter",
        }),
      ),
      { n: 1 },
    );
    const said = JSON.parse(await mcp.tool("keel_said", { after: 0 })) as {
      sayings: Body[];
    };
    assert.deepEqual(
      said.sayings.map(({ from, to, text }) => ({ from, to, text })),
      [{ from: "user", to: "orch", text: "from the adapter" }],
    );
  } finally {
    await stop(mcp.child);
  }
});

test("section 7: at begin the part copies ARCH-HANDLER.md into the folder of copies as arch.md", async () => {
  // The handler documents of this setup, with the Arch handlers beside them
  // as in the repo, and no orch, so that begin stops at the start of the
  // first orch, after the copies are made, and no headless is started.
  const documents = ["builder", "audit", "judge", "observer"];
  for (const name of documents)
    writeFileSync(join(handlers, `${name}.md`), `# ${name}\n`);
  mkdirSync(join(handlers, "arch"));
  const arch = read("handlers/arch/ARCH-HANDLER.md");
  writeFileSync(join(handlers, "arch/ARCH-HANDLER.md"), arch);
  execFileSync("git", ["init", "-q"], { cwd: repo });
  const creds = join(scratch, "creds.json");
  writeFileSync(
    creds,
    JSON.stringify({
      arch: `http://127.0.0.1:${await freePort()}`,
      stack: "Keel",
      repo,
      agents: {},
    }),
    {
      mode: 0o600,
    },
  );

  const login = await fetch(`${app.url}/api/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: user, password }),
  });
  const token = ((await login.json()) as { token: string }).token;
  const call = async (
    method: string,
    path: string,
    body?: unknown,
  ): Promise<{ status: number; body: Body }> => {
    const answer = await fetch(`${app.url}/api${path}`, {
      method,
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: answer.status, body: (await answer.json()) as Body };
  };

  const part = spawn("npm", ["run", "local"], {
    cwd: root,
    env: {
      ...process.env,
      HOME: home,
      XDG_STATE_HOME: state,
      KEEL_URL: app.url,
      KEEL_USER: user,
      KEEL_PASS_FILE: passFile,
      KEEL_CREDS: creds,
      KEEL_HANDLERS: handlers,
      KEEL_HEADLESS: `keel-section-test-starts-no-headless -p "Read the file {prompt}."`,
      KEEL_SYSTEMD: "no",
    },
    detached: true,
  });
  let printed = "";
  part.stdout.on("data", (chunk: Buffer) => (printed += chunk.toString()));
  part.stderr.on("data", (chunk: Buffer) => (printed += chunk.toString()));
  try {
    let connected = false;
    for (let i = 0; i < 300 && !connected; i += 1) {
      connected = (await call("GET", "/status")).body.connected === true;
      if (!connected) await sleep(100);
    }
    assert.ok(connected, printed);
    assert.deepEqual(await call("POST", "/build/start", {}), {
      status: 502,
      body: { error: "No handler document named orch." },
    });

    const found: string[] = [];
    const walk = (at: string): void => {
      for (const entry of readdirSync(at, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        const path = join(at, entry.name);
        if (readdirSync(path).includes("arch.md")) found.push(path);
        walk(path);
      }
    };
    walk(state);
    assert.equal(found.length, 1, `folders with arch.md: ${found.join(", ")}`);
    assert.equal(readFileSync(join(found[0], "arch.md"), "utf8"), arch);
  } finally {
    await stop(part);
  }
});
