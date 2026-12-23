// Turn test of E6.2: the workers wired to the API. Each of the five handler
// documents holds, at the top and under the heading of its role, the same
// section word for word, headed "Reaching Keel": the name of the worker in
// KEEL_WORKER and its role in KEEL_ROLE, the web app at KEEL_URL, the creds
// under "Your sign-in" at the end of the document and its own alone, one
// sign-in with login whose token is kept in a variable of the shell and sent
// in the header of every call, and the password and the token written in no
// file, no saying and no log; then each call a worker makes, one curl command
// on those variables; then that Keel checks the sign-in and the level on every
// call, that a 403 is not tried another way, and that a wait is held until
// somebody says something to the worker or its role. Here the curl commands
// are run as they are written, in one bash, against the web app started
// locally, signed in as the owner of an account: login keeps a token and
// prints neither it nor the password, and every other call reaches its route
// with that token in its header. A worker signing in as itself, which needs a
// living worker, is left to live judging (A7, E0.3).
import { strict as assert } from "node:assert";
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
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
import { join, resolve } from "node:path";
import { after, before, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";

const root = resolve(__dirname, "../../..");
const scratch = mkdtempSync(join(tmpdir(), "keel-turn-"));
const data = join(scratch, "data");
mkdirSync(data);
const roles = ["orch", "builder", "audit", "judge", "observer"];
const calls = [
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
];

const read = (path: string): string => readFileSync(join(root, path), "utf8");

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

// The commands of a section: each fenced block of code is one command.
const commands = (text: string): string[] =>
  [...text.matchAll(/^```[a-z]*\n([\s\S]*?)^```/gm)].map(([, code]) =>
    code.trim(),
  );

// The route a curl command calls on KEEL_URL.
const routeOf = (command: string): string | null =>
  /\$\{?KEEL_URL\}?\/api\/([a-z/-]+)/.exec(command)?.[1] ?? null;

test("E6.2: each handler document has Reaching Keel at the top, under the heading of its role", () => {
  for (const role of roles) {
    const path = `handlers/${role}.md`;
    const all = headings(read(path).split("\n"));
    assert.equal(all[0]?.title.toLowerCase(), role, path);
    assert.equal(all[1]?.title, "Reaching Keel", `${path}: not at the top`);
    assert.ok(all[1].level > all[0].level, `${path}: not under the role`);
  }
});

test("E6.2: Reaching Keel is the same, word for word, in the five documents", () => {
  const texts = roles.map((role) =>
    section(`handlers/${role}.md`, "Reaching Keel"),
  );
  for (const text of texts.slice(1)) assert.equal(text, texts[0]);
});

test("E6.2: Reaching Keel names the variables, the sign-in, and the rules of every call", () => {
  const text = section("handlers/orch.md", "Reaching Keel");
  for (const word of [
    "KEEL_WORKER",
    "KEEL_ROLE",
    "KEEL_URL",
    '"Your sign-in"',
    "yours alone",
    "login",
    "worker name",
    "header",
    "no file, no saying and no log",
    "403",
    "your role",
  ]) {
    assert.ok(text.includes(word), `Reaching Keel does not say ${word}`);
  }
});

test("E6.2: Reaching Keel gives each call a worker makes as one curl command on its variables", () => {
  const text = section("handlers/orch.md", "Reaching Keel");
  const given = commands(text);
  assert.deepEqual(given.map(routeOf), calls);
  for (const command of given) {
    assert.equal(
      command.match(/\bcurl\b/g)?.length,
      1,
      `not one curl command: ${command}`,
    );
    assert.match(command, /"\$\{?KEEL_URL\}?\/api\//);
    if (routeOf(command) !== "login") {
      // The token goes to curl on its standard input, as its config (-K -
      // fed by a here-string), and never on its command line.
      const [line, fed = ""] = command.split("<<<");
      assert.match(line, /\s-K -(?=\s|$)/, `no config on stdin: ${command}`);
      assert.doesNotMatch(
        line,
        /Authorization|KEEL_TOKEN/,
        `the token on the command line: ${command}`,
      );
      assert.match(
        fed,
        /^\s*"header = \\"Authorization: Bearer \$\{?KEEL_TOKEN\}?/,
        `no header on stdin: ${command}`,
      );
    }
  }
});

test("E6.2: no handler document of the repo holds a sign-in", () => {
  for (const role of roles) {
    const all = headings(read(`handlers/${role}.md`).split("\n"));
    assert.ok(!all.some(({ title }) => title === "Your sign-in"), role);
  }
});

const user = "uma";
const password = randomBytes(12).toString("hex");
const passFile = join(scratch, "uma.pass");
writeFileSync(passFile, `${password}\n`, { mode: 0o600 });
let child: ChildProcess | null = null;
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
  url = `http://127.0.0.1:${port}/keel`;
  for (let i = 0; i < 300; i += 1) {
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
  const running = child;
  if (running && running.exitCode === null && running.signalCode === null) {
    await new Promise<void>((done) => {
      running.on("exit", () => done());
      process.kill(-(running.pid as number), "SIGTERM");
    });
  }
  rmSync(scratch, { recursive: true, force: true });
});

test("E6.2: the curl commands, run as written, sign in once and send the token in the header of every call", async () => {
  // A saying to the person, so that the wait of the owner answers at once.
  const signedIn = await fetch(`${url}/api/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: user, password }),
  });
  const { token } = (await signedIn.json()) as { token: string };
  const said = await fetch(`${url}/api/say`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ kind: "nudge", to: "person", text: "E6.2" }),
  });
  assert.equal(said.status, 200);

  const given = commands(section("handlers/orch.md", "Reaching Keel"));
  const kept = join(scratch, "kept-token");
  const bash = [
    "set -u",
    ...given.flatMap((command) => [
      `printf '\\n@@ %s\\n' ${JSON.stringify(routeOf(command))}`,
      command,
    ]),
    `printf '%s' "$KEEL_TOKEN" > ${JSON.stringify(kept)}`,
  ].join("\n");
  const ran = spawnSync("bash", ["-c", bash], {
    cwd: scratch,
    env: {
      PATH: process.env.PATH,
      HOME: scratch,
      KEEL_URL: url,
      KEEL_USER: user,
      KEEL_PASS: password,
      KEEL_WORKER: "orch-1",
      KEEL_ROLE: "orch",
    },
    encoding: "utf8",
    timeout: 60_000,
  });
  const printed = `${ran.stdout}${ran.stderr}`;
  assert.equal(ran.status, 0, printed);
  const keptToken = readFileSync(kept, "utf8");
  assert.ok(keptToken.length > 0, "login kept no token");
  assert.ok(!printed.includes(password), "the password is printed");
  assert.ok(!printed.includes(keptToken), "the token is printed");

  const answers = new Map<string, string>();
  for (const part of ran.stdout.split("\n@@ ").slice(1)) {
    const at = part.indexOf("\n");
    answers.set(part.slice(0, at), part.slice(at + 1).trim());
  }
  assert.equal(answers.get("login"), "", "login printed something");
  for (const route of calls.slice(1)) {
    const answer = answers.get(route) ?? "";
    let body: unknown;
    try {
      body = JSON.parse(answer);
    } catch {
      assert.fail(`${route} did not answer JSON: ${answer}`);
    }
    assert.notDeepEqual(body, { error: "Sign in." }, `${route}: no token`);
    assert.notDeepEqual(body, { error: "Not found." }, `${route}: no route`);
  }
  assert.match(answers.get("wait") ?? "", /"E6\.2"/, "wait took no saying");
});

test("E6.2: say, run as written, carries a text with quotes, apostrophes, signs of the shell and lines, whole", async () => {
  // Hot fix of 12-23 (the Malbolge live test, fault F5): a worker that had
  // to say a text with quotes in it wrote a say of its own, which broke.
  const text = `The builder's hand-off: "ready for review".\nIt costs $5 \`and\` a back\\slash; {not} a 'quote'.`;
  const say = commands(section("handlers/orch.md", "Reaching Keel")).find(
    (command) => routeOf(command) === "say",
  );
  assert.ok(say, "Reaching Keel has no say");
  assert.ok(say.includes("<text>"), "say has no place for the text");
  const login = commands(section("handlers/orch.md", "Reaching Keel")).find(
    (command) => routeOf(command) === "login",
  );
  assert.ok(login);
  const filled = say
    .replace("<flag or nudge>", "nudge")
    .replace("<to>", "person")
    .replace("<text>", text);
  const ran = spawnSync("bash", ["-c", `set -u\n${login}\n${filled}`], {
    cwd: scratch,
    env: {
      PATH: process.env.PATH,
      HOME: scratch,
      KEEL_URL: url,
      KEEL_USER: user,
      KEEL_PASS: password,
      KEEL_WORKER: "orch-1",
      KEEL_ROLE: "orch",
    },
    encoding: "utf8",
    timeout: 60_000,
  });
  assert.equal(ran.status, 0, `${ran.stdout}${ran.stderr}`);
  const { n } = JSON.parse(ran.stdout.trim()) as { n: number };
  assert.equal(typeof n, "number", ran.stdout);

  const signedIn = await fetch(`${url}/api/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: user, password }),
  });
  const { token } = (await signedIn.json()) as { token: string };
  const said = await fetch(`${url}/api/said?after=${n - 1}`, {
    headers: { authorization: `Bearer ${token}` },
  });
  const { sayings } = (await said.json()) as {
    sayings: { n: number; kind: string; to: string; text: string }[];
  };
  const mine = sayings.find((saying) => saying.n === n);
  assert.deepEqual(mine && { kind: mine.kind, to: mine.to, text: mine.text }, {
    kind: "nudge",
    to: "person",
    text,
  });
});
