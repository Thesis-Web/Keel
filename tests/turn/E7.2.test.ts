// Turn test of E7.2: the MCP adapter. mcp/adapter.ts is written in the place
// of its comment line, and the script mcp of package.json runs
// dist/mcp/adapter.js. It speaks MCP over stdio with the npm package
// @modelcontextprotocol/sdk, and gives one tool for each call a worker makes,
// named keel_ and then the route: the eighteen names of the line and nothing
// else, no tool for build/start, build/stop or the settings (E7.2#1). Each
// takes the fields of its route (E4.1 to E4.18) and makes that one call with
// KEEL_URL from its environment, and gives back the JSON of the answer, an
// error text as it came. By the architect's ruling of 07:35 UTC 12-22 (option
// 2, under the owner's order of 06:15), keel_login takes no field: the adapter
// reads the user name and the password of KEEL_ROLE from the lines Reaching
// Keel's load reads in $KEEL_HANDLERS/$KEEL_ROLE.md and the worker name from
// KEEL_WORKER, keeps the token in memory, and gives back the answer with the
// token taken out; no tool takes or gives back a password or a token, and the
// adapter writes neither anywhere. Here the adapter is spoken to over its
// stdio, as an MCP client does, with the web app started locally behind a
// proxy that records each call, signed in as the owner of an account. At the
// end of "Reaching Keel" the five handler documents say the same sentence. A
// worker using the tools, which needs a living worker, is left to live
// judging (A7, E0.3).
import { strict as assert } from "node:assert";
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer as listen, request } from "node:http";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { after, before, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";

const root = resolve(__dirname, "../../..");
const read = (path: string): string => readFileSync(join(root, path), "utf8");
const roles = ["orch", "builder", "audit", "judge", "observer"];

// Each tool, its route, its method and the fields of its route (E4.1 to
// E4.18). keel_login has no field (the ruling of 07:35).
type Route = { route: string; method: "GET" | "POST"; fields: string[] };
const tools: Record<string, Route> = {
  keel_login: { route: "login", method: "POST", fields: [] },
  keel_say: { route: "say", method: "POST", fields: ["kind", "to", "text"] },
  keel_wait: { route: "wait", method: "GET", fields: [] },
  keel_workers: { route: "workers", method: "GET", fields: [] },
  keel_tokens: { route: "tokens", method: "POST", fields: ["tokens"] },
  keel_status: { route: "status", method: "GET", fields: [] },
  keel_said: { route: "said", method: "GET", fields: ["after"] },
  keel_worker_start: {
    route: "worker/start",
    method: "POST",
    fields: ["role", "handler", "hydration", "what"],
  },
  keel_worker_kill: {
    route: "worker/kill",
    method: "POST",
    fields: ["worker"],
  },
  keel_sheet_new: { route: "sheet/new", method: "POST", fields: ["block"] },
  keel_sheet_tick: { route: "sheet/tick", method: "POST", fields: ["task"] },
  keel_sheet: { route: "sheet", method: "GET", fields: ["turn"] },
  keel_sheet_commit: {
    route: "sheet/commit",
    method: "POST",
    fields: ["turn"],
  },
  keel_git_push: { route: "git/push", method: "POST", fields: ["commit"] },
  keel_git_pushed: { route: "git/pushed", method: "GET", fields: ["commit"] },
  keel_git_pin: { route: "git/pin", method: "POST", fields: ["commit"] },
  keel_git_pin_back: { route: "git/pin-back", method: "POST", fields: [] },
  keel_thing: { route: "thing", method: "GET", fields: ["name"] },
};

// What each tool is called with here, in this order: the saying to the
// person comes before the wait, so that the wait of the owner answers at once.
const commit = "0".repeat(40);
const given: [string, Record<string, unknown>][] = [
  ["keel_login", {}],
  ["keel_say", { kind: "nudge", to: "person", text: "E7.2" }],
  ["keel_wait", {}],
  ["keel_workers", {}],
  ["keel_tokens", { tokens: 1 }],
  ["keel_status", {}],
  ["keel_said", { after: 0 }],
  [
    "keel_worker_start",
    { role: "builder", handler: "builder", hydration: "E7.2", what: "E7.2" },
  ],
  ["keel_worker_kill", { worker: "nobody-of-e7-2" }],
  ["keel_sheet_new", { block: "E7.2" }],
  ["keel_sheet_tick", { task: "E7.2" }],
  ["keel_sheet", {}],
  ["keel_sheet_commit", { turn: 1 }],
  ["keel_git_push", { commit }],
  ["keel_git_pushed", { commit }],
  ["keel_git_pin", { commit }],
  ["keel_git_pin_back", {}],
  ["keel_thing", { name: "nothing-of-e7-2" }],
];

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
  const end = all.slice(at + 1).find((one) => one.level <= all[at].level);
  return lines.slice(all[at].at + 1, end?.at ?? lines.length).join("\n");
}

// The words of a text, in one case, without the marks of markdown.
const plain = (text: string): string =>
  text
    .replace(/[`*]/g, "")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, " ")
    .toLowerCase();

test("E7.2: mcp/adapter.ts is written in the place of its comment line, with the MCP SDK", () => {
  const text = read("mcp/adapter.ts");
  assert.ok(
    text.split("\n").filter((line) => line.trim() !== "").length > 1,
    "mcp/adapter.ts is still its comment line",
  );
  assert.match(text, /["']@modelcontextprotocol\/sdk\//);
  const json = JSON.parse(read("package.json")) as {
    scripts: Record<string, string>;
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  assert.ok(
    json.dependencies?.["@modelcontextprotocol/sdk"] ??
      json.devDependencies?.["@modelcontextprotocol/sdk"],
    "package.json has not the package @modelcontextprotocol/sdk",
  );
  assert.match(json.scripts.mcp ?? "", /(^|\s)dist\/mcp\/adapter\.js(\s|$)/);
});

test("E7.2: at the end of Reaching Keel the five handler documents say the same sentence of the tools", () => {
  const ends = roles.map((role) => {
    const text = section(`handlers/${role}.md`, "Reaching Keel").trim();
    return text.split(/\n\s*\n/).at(-1) ?? "";
  });
  for (const end of ends.slice(1)) assert.equal(end, ends[0]);
  const words = plain(ends[0]);
  for (const one of [
    "a worker that is not free to run commands",
    "in the place of the curl commands",
    ...Object.keys(tools),
  ]) {
    assert.ok(
      words.includes(one),
      `the end of Reaching Keel does not say ${one}`,
    );
  }
});

// The web app, behind a proxy that records each call and its answer.
const scratch = mkdtempSync(join(tmpdir(), "keel-turn-"));
const folder = (name: string): string => {
  const path = join(scratch, name);
  mkdirSync(path, { recursive: true });
  return path;
};
const data = folder("data");
const home = folder("home");
const cwd = folder("cwd");
const copies = folder("copies");
const user = "una";
const password = randomBytes(12).toString("hex");
const passFile = join(scratch, "una.pass");
writeFileSync(passFile, `${password}\n`, { mode: 0o600 });
const copy = `# orch\n\nThe handler of a test.\n\n## Your sign-in\n\nbuilder user: not-una\nbuilder password: ${randomBytes(12).toString("hex")}\norch user: ${user}\norch password: ${password}\n`;
writeFileSync(join(copies, "orch.md"), copy, { mode: 0o600 });

type Seen = {
  method: string;
  url: string;
  authorization: string | undefined;
  body: string;
  status: number;
  answer: string;
};
const seen: Seen[] = [];
const children: ChildProcess[] = [];
let proxy: ReturnType<typeof listen> | null = null;
let appPort = 0;
let url = "";

function freePort(): Promise<number> {
  return new Promise((done) => {
    const probe = createServer().listen(0, "127.0.0.1", () => {
      const { port } = probe.address() as { port: number };
      probe.close(() => done(port));
    });
  });
}

before(async () => {
  const made = spawnSync(
    "npm",
    ["run", "account", "--", user, "--pass-file", passFile],
    { cwd: root, env: { ...process.env, KEEL_DATA: data }, encoding: "utf8" },
  );
  assert.equal(made.status, 0, `${made.stdout}${made.stderr}`);
  appPort = await freePort();
  const app = spawn("npm", ["start"], {
    cwd: root,
    env: {
      ...process.env,
      KEEL_HOST: "127.0.0.1",
      KEEL_PORT: String(appPort),
      KEEL_DATA: data,
    },
    detached: true,
    stdio: "ignore",
  });
  children.push(app);
  let up = false;
  for (let i = 0; i < 300 && !up && app.exitCode === null; i += 1) {
    try {
      up =
        (await fetch(`http://127.0.0.1:${appPort}/keel/api/version`)).status ===
        200;
    } catch {
      await sleep(100);
    }
  }
  assert.ok(up, "npm start did not answer");
  const running = listen((asked, answer) => {
    const parts: Buffer[] = [];
    asked.on("data", (part: Buffer) => parts.push(part));
    asked.on("end", () => {
      const body = Buffer.concat(parts);
      const one: Seen = {
        method: asked.method ?? "",
        url: asked.url ?? "",
        authorization: asked.headers.authorization,
        body: body.toString("utf8"),
        status: 0,
        answer: "",
      };
      seen.push(one);
      const onward = request(
        {
          host: "127.0.0.1",
          port: appPort,
          method: asked.method,
          path: asked.url,
          headers: asked.headers,
        },
        (back) => {
          const got: Buffer[] = [];
          back.on("data", (part: Buffer) => got.push(part));
          back.on("end", () => {
            one.status = back.statusCode ?? 0;
            one.answer = Buffer.concat(got).toString("utf8");
            answer.writeHead(one.status, back.headers);
            answer.end(one.answer);
          });
        },
      );
      onward.end(body);
    });
  });
  proxy = running;
  const proxyPort = await freePort();
  await new Promise<void>((done) =>
    running.listen(proxyPort, "127.0.0.1", () => done()),
  );
  url = `http://127.0.0.1:${proxyPort}/keel`;
});

after(async () => {
  for (const child of children.reverse()) {
    if (child.exitCode !== null || child.signalCode !== null) continue;
    await new Promise<void>((done) => {
      child.on("exit", () => done());
      if (child.spawnargs[0] === "npm" && child.pid) {
        try {
          process.kill(-child.pid, "SIGTERM");
          return;
        } catch {
          // not a group of its own
        }
      }
      child.kill("SIGTERM");
    });
  }
  proxy?.closeAllConnections();
  proxy?.close();
  rmSync(scratch, { recursive: true, force: true });
});

// A client of MCP over the stdio of a child: one JSON-RPC message a line.
type Message = {
  id?: number;
  result?: Record<string, unknown>;
  error?: { message: string };
};
function client(child: ChildProcess) {
  let buffered = "";
  let next = 1;
  const waiting = new Map<number, (message: Message) => void>();
  child.stdout?.on("data", (chunk: Buffer) => {
    buffered += chunk.toString("utf8");
    for (let at = buffered.indexOf("\n"); at !== -1;) {
      const line = buffered.slice(0, at).trim();
      buffered = buffered.slice(at + 1);
      at = buffered.indexOf("\n");
      if (line === "") continue;
      const message = JSON.parse(line) as Message;
      if (message.id !== undefined) waiting.get(message.id)?.(message);
    }
  });
  const send = (message: Record<string, unknown>): void => {
    child.stdin?.write(`${JSON.stringify({ jsonrpc: "2.0", ...message })}\n`);
  };
  const ask = (method: string, params: unknown): Promise<Message> => {
    const id = next;
    next += 1;
    return new Promise((done, fail) => {
      const timer = setTimeout(
        () => fail(new Error(`no answer to ${method}`)),
        30_000,
      );
      waiting.set(id, (message) => {
        clearTimeout(timer);
        done(message);
      });
      send({ id, method, params });
    });
  };
  const open = async (): Promise<Message> => {
    const opened = await ask("initialize", {
      protocolVersion: "2024-11-05",
      capabilities: {},
      clientInfo: { name: "keel-turn-test", version: "1" },
    });
    send({ method: "notifications/initialized" });
    return opened;
  };
  return { ask, open };
}

test("E7.2: npm run mcp speaks MCP over stdio", async () => {
  const child = spawn("npm", ["run", "--silent", "mcp"], {
    cwd: root,
    env: { ...process.env, KEEL_URL: url },
    detached: true,
  });
  children.push(child);
  const opened = await client(child).open();
  assert.ok(opened.result?.serverInfo, JSON.stringify(opened));
});

test("E7.2: the adapter gives the eighteen tools, each makes its one call with KEEL_URL, and no password or token goes in or out", async () => {
  const child = spawn("node", [join(root, "dist/mcp/adapter.js")], {
    cwd,
    env: {
      PATH: process.env.PATH,
      HOME: home,
      KEEL_URL: url,
      KEEL_HANDLERS: copies,
      KEEL_ROLE: "orch",
      KEEL_WORKER: "orch-1",
    },
  });
  children.push(child);
  let printed = "";
  child.stderr?.on("data", (chunk: Buffer) => (printed += chunk.toString()));
  const mcp = client(child);
  await mcp.open();

  const listed = await mcp.ask("tools/list", {});
  const list = (listed.result?.tools ?? []) as {
    name: string;
    inputSchema?: { properties?: Record<string, unknown> };
  }[];
  assert.deepEqual(
    list.map(({ name }) => name).sort(),
    Object.keys(tools).sort(),
    "not the eighteen tools of the line",
  );
  for (const { name, inputSchema } of list) {
    assert.doesNotMatch(name, /build|settings/, `a tool ${name}`);
    assert.deepEqual(
      Object.keys(inputSchema?.properties ?? {}).sort(),
      [...tools[name].fields].sort(),
      `${name} does not take the fields of ${tools[name].route}`,
    );
  }
  assert.ok(
    !JSON.stringify(list).includes(password),
    "a tool names the password",
  );

  let token = "";
  const outs: string[] = [];
  for (const [name, args] of given) {
    const { route, method } = tools[name];
    const from = seen.length;
    const called = await mcp.ask("tools/call", { name, arguments: args });
    const calls = seen.slice(from);
    assert.equal(calls.length, 1, `${name} made not one call`);
    const [one] = calls;
    const [path, query = ""] = one.url.split("?");
    assert.equal(one.method, method, `${name}: not ${method}`);
    assert.equal(path, `/keel/api/${route}`, `${name}: not its route`);
    if (name === "keel_login") {
      assert.deepEqual(JSON.parse(one.body), {
        name: user,
        password,
        worker: "orch-1",
      });
      token = (JSON.parse(one.answer) as { token: string }).token;
      assert.ok(token, `the sign-in failed: ${one.answer}`);
    } else {
      assert.equal(one.authorization, `Bearer ${token}`, `${name}: no token`);
      if (method === "POST") {
        assert.deepEqual(JSON.parse(one.body || "{}"), args, name);
      } else {
        assert.deepEqual(
          Object.fromEntries(new URLSearchParams(query)),
          Object.fromEntries(
            Object.entries(args).map(([key, value]) => [key, String(value)]),
          ),
          name,
        );
      }
    }
    const body = JSON.parse(one.answer) as Record<string, unknown>;
    assert.notDeepEqual(body, { error: "Sign in." }, `${name}: no token`);
    assert.notDeepEqual(body, { error: "Not found." }, `${name}: no route`);

    const content = (called.result?.content ?? []) as {
      type: string;
      text?: string;
    }[];
    const text = content
      .filter(({ type }) => type === "text")
      .map((part) => part.text ?? "")
      .join("");
    outs.push(text);
    if (one.status === 200) {
      const expected = { ...body };
      if (name === "keel_login") delete expected.token;
      assert.deepEqual(JSON.parse(text), expected, `${name}: not the answer`);
    } else {
      let same = text === body.error;
      try {
        same ||= JSON.stringify(JSON.parse(text)) === JSON.stringify(body);
      } catch {
        // not JSON: the error text alone
      }
      assert.ok(same, `${name}: not the error as it came: ${text}`);
    }
    if (name === "keel_wait") assert.match(text, /"E7\.2"/, "no saying");
  }
  for (const text of [...outs, printed]) {
    assert.ok(!text.includes(password), "the password is given back");
    assert.ok(!text.includes(token), "the token is given back");
  }
  assert.deepEqual(readdirSync(home), [], "the adapter wrote in HOME");
  assert.deepEqual(readdirSync(cwd), [], "the adapter wrote where it runs");
  assert.deepEqual(readdirSync(copies), ["orch.md"]);
  assert.equal(readFileSync(join(copies, "orch.md"), "utf8"), copy);
});
