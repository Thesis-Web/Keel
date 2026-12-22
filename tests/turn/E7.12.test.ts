// Turn test of E7.12: the part "Stop" of the orch: a flag stop is said on to
// the live orch; the live orch stops at the best time, starts no next builder,
// tells the other orch and the observer, says to the person on which block the
// build stands, and dies. The part is read as handlers/orch.md holds it, after
// the sections that are the same in all five, with the words of the line. A
// worker acting by it is left to live judging (A7, E0.3).
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";

const root = resolve(__dirname, "../../..");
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

// The words of a text, in one case, without the marks of markdown.
const plain = (text: string): string =>
  text
    .replace(/[`*]/g, "")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, " ")
    .toLowerCase();

// A part of a handler document comes after the sections that are the same in
// all five, the last of which is "Every worker" (E7.3), at their level.
function isPart(path: string, title: string): void {
  const all = headings(read(path).split("\n"));
  const same = all.findIndex((one) => one.title === "Every worker");
  const part = all.findIndex((one) => one.title === title);
  assert.ok(same > 0, `${path} has no section "Every worker"`);
  assert.ok(
    part > same,
    `${path}: "${title}" is not after the sections that are the same in all five`,
  );
  assert.equal(
    all[part].level,
    all[same].level,
    `${path}: "${title}" is not at their level`,
  );
}

// The section says each of the words of the line.
function says(path: string, title: string, words: string[]): void {
  const text = plain(section(path, title));
  for (const one of words) {
    assert.ok(
      text.includes(plain(one)),
      `"${title}" of ${path} does not say: ${one}`,
    );
  }
}

test('E7.12: handlers/orch.md has the part "Stop" after the sections that are the same in all five', () => {
  isPart("handlers/orch.md", "Stop");
});

test('E7.12: "Stop" says what the line says', () => {
  says("handlers/orch.md", "Stop", [
    "A build can be stopped",
    "A flag from user with the text stop, when you are idle, you say on to the live orch",
    "When you are the live orch: the best time to stop is right after you have spun up the other orch",
    "in the middle of a turn you let the builder or the judge of that turn be done first",
    "Then you start no next builder, you tell the other orch and the observer that the build is stopped and that their turn is over, you say to the person on which block the build stands, and you die",
  ]);
});

test('E7.12: "Stop" says that after a stop the live orch starts no new worker, and reads what was said to it before each start', () => {
  says("handlers/orch.md", "Stop", [
    "After a stop you start no new worker of any role",
    "the one at work finishes",
    "Before each start of a worker you read what was said to you",
  ]);
});

test('E7.12: "Stop" says that the orch reads what was said to it with a wait it ends itself, never with said, that the idle orch says on every saying it takes but its own, and that a wait ended unanswered is held again', () => {
  says("handlers/orch.md", "Stop", [
    "You read it with a wait that you end yourself after a few seconds, never with said",
    "you make no said call",
    "That wait is a read of what is there already, not a wait on a clock",
    "A wait that ends before it is answered takes nothing",
    "You do not hold that wait again: what it answered is what was waiting",
    "When you are the idle orch, a saying your wait takes is taken once, so the live orch never sees what you keep",
    "Every saying you take you say on to the live orch, whole, by its worker name, at once, except the handoff of an observer and what the live orch says to you (its handoff to you, its stop, your turn is over), which are yours and are never said back on; then you hold your wait again",
    "When the live orch tells you the build is stopped, you take the stop and die",
    "A wait whose command ends with no answer, by a time limit of the tool or a dropped line, and not because you ended it yourself, took nothing: you hold it again at once",
    "When you are the idle orch, you sit idle until you are told the build is stopped or you are promoted; you never end your turn while you are idle",
  ]);
});

// The fifth try (E7.12#23): the read and the start are one act. The command
// of "Stop" that starts a worker: the one sh block of the part that calls
// worker/start.
function startCommand(): string {
  const part = section("handlers/orch.md", "Stop");
  const found = [...part.matchAll(/^```sh\n([\s\S]*?)^```/gm)]
    .map((one) => one[1])
    .filter((block) => block.includes("/api/worker/start"));
  assert.equal(
    found.length,
    1,
    '"Stop" of handlers/orch.md has not one command that starts a worker',
  );
  return found[0];
}

test('E7.12: "Stop" starts each worker in a command of its own, which first makes the read by wait and starts the worker only where that read took no stop', () => {
  says("handlers/orch.md", "Stop", [
    "The read and the start are one act",
    "Each worker is started in a command of its own, which first makes the read by wait and starts the worker only where that read took no stop",
    "There are never two starts in one command, and never a start in a command that makes no read",
    "This holds for every start of a worker, the starts of First orch too",
    "At its head are the load and the login of Reaching Keel, as they are there; what it adds to them is the read and the start, two calls made as the calls of Reaching Keel are made, with shell builtins only around them, and it puts no password or token on a command line",
    "It ends its wait itself after five seconds",
    "It starts the worker only where the read took sayings and none of them holds the word stop, or where the read took nothing",
    "where a saying it took holds the word stop, or where the read failed, it starts nothing and says so",
  ]);

  const command = startCommand();
  const reaching = section("handlers/orch.md", "Reaching Keel");
  const load =
    /^ {4}while IFS= read -r line[\s\S]*?^ {4}done < "\$KEEL_HANDLERS\/\$KEEL_ROLE\.md"$/m
      .exec(reaching)?.[0]
      .replace(/^ {4}/gm, "");
  const login = [...reaching.matchAll(/^```sh\n([\s\S]*?)^```/gm)]
    .map((one) => one[1])
    .find((block) => block.includes("/api/login"));
  assert.ok(load && login, "Reaching Keel has no load or no login");
  assert.ok(
    command.startsWith(`${load}\n${login}`),
    "the command does not start with the load and the login of Reaching Keel",
  );
  assert.equal(
    command.split("/api/worker/start").length - 1,
    1,
    "not one start in the command",
  );
  const read = command.indexOf("/api/wait");
  assert.ok(
    read !== -1 && read < command.indexOf("/api/worker/start"),
    "the command makes no read by wait before the start",
  );
  assert.ok(!command.includes("/api/said"), "the command calls said");
  assert.equal(
    command.split("$KEEL_PASS").length - 1,
    1,
    "the password is used outside the login",
  );
  for (const line of command.slice(load.length + login.length).split("\n")) {
    if (line.includes("$KEEL_TOKEN")) {
      assert.ok(
        line.includes(`<<< "header = \\"Authorization: Bearer $KEEL_TOKEN"\\"`),
        `the token is not given to curl on its standard input: ${line}`,
      );
    }
  }
});

// The command, run as it is written in one bash, against a web app the test
// makes on 127.0.0.1 that keeps the calls it takes.
type Read = "stop" | "stop said on" | "saying" | "nothing" | "refused";

async function run(wait: Read): Promise<{
  calls: string[];
  started: unknown[];
  printed: string;
  secrets: string[];
}> {
  const script = startCommand()
    .replace("<role>", "builder")
    .replace("<handler>", "builder")
    .replace("<hydration>", "Block E1.4.")
    .replace("<what>", "E1.4");
  const password = randomBytes(12).toString("hex");
  const token = randomBytes(12).toString("hex");
  const calls: string[] = [];
  const started: unknown[] = [];
  const sayings: Record<string, object[]> = {
    stop: [
      { n: 3, kind: "flag", from: "user", to: "orch", text: "stop", at: "" },
    ],
    "stop said on": [
      {
        n: 4,
        kind: "flag",
        from: "orch-2",
        to: "orch-1",
        text: "Said on whole, flag n=3 from user to orch: stop",
        at: "",
      },
    ],
    saying: [
      {
        n: 5,
        kind: "nudge",
        from: "builder-4",
        to: "orch",
        text: "Turn done: commit 1a2b.",
        at: "",
      },
    ],
  };
  const server = createServer((req, res) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      const path = (req.url ?? "").replace(/\?.*$/, "");
      calls.push(path);
      const answer = (status: number, json: unknown) => {
        res.writeHead(status, { "content-type": "application/json" });
        res.end(JSON.stringify(json));
      };
      if (path === "/keel/api/login") {
        if (wait === "refused") answer(401, { error: "Wrong sign-in." });
        else answer(200, { token });
      } else if (req.headers.authorization !== `Bearer ${token}`) {
        answer(401, { error: "Sign in." });
      } else if (path === "/keel/api/wait") {
        if (wait !== "nothing") answer(200, { sayings: sayings[wait] });
      } else if (path === "/keel/api/worker/start") {
        started.push(JSON.parse(body));
        answer(200, { worker: "builder-4" });
      } else {
        answer(404, { error: "Not found." });
      }
    });
  });
  await new Promise<void>((done) =>
    server.listen(0, "127.0.0.1", () => done()),
  );
  const { port } = server.address() as AddressInfo;
  const scratch = mkdtempSync(join(tmpdir(), "keel-E7.12-"));
  try {
    writeFileSync(
      join(scratch, "orch.md"),
      `# orch\n\n## Your sign-in\n\norch user: orch-user\norch password: ${password}\n`,
    );
    const printed = await new Promise<string>((done) => {
      const child = spawn("bash", ["-c", script], {
        cwd: scratch,
        env: {
          PATH: process.env.PATH,
          HOME: scratch,
          KEEL_URL: `http://127.0.0.1:${port}/keel`,
          KEEL_WORKER: "orch-1",
          KEEL_ROLE: "orch",
          KEEL_HANDLERS: scratch,
        },
        stdio: ["ignore", "pipe", "pipe"],
      });
      let out = "";
      child.stdout.on("data", (chunk) => (out += chunk));
      child.stderr.on("data", (chunk) => (out += chunk));
      const limit = setTimeout(() => child.kill("SIGKILL"), 30_000);
      child.on("close", () => {
        clearTimeout(limit);
        done(out);
      });
    });
    return { calls, started, printed, secrets: [password, token] };
  } finally {
    server.closeAllConnections();
    server.close();
    rmSync(scratch, { recursive: true, force: true });
  }
}

test('E7.12: the command of "Stop", run as written, starts the worker only where its read took no stop', async () => {
  for (const wait of ["stop", "stop said on", "refused"] as Read[]) {
    const { calls, started, printed, secrets } = await run(wait);
    assert.ok(calls.includes("/keel/api/wait"), `${wait}: no read\n${printed}`);
    assert.deepEqual(started, [], `${wait}: a worker was started\n${printed}`);
    for (const secret of secrets) {
      assert.ok(!printed.includes(secret), `${wait}: a secret is printed`);
    }
  }
  for (const wait of ["saying", "nothing"] as Read[]) {
    const { calls, started, printed, secrets } = await run(wait);
    assert.deepEqual(
      calls,
      ["/keel/api/login", "/keel/api/wait", "/keel/api/worker/start"],
      `${wait}: not the read and then one start\n${printed}`,
    );
    assert.deepEqual(
      started,
      [
        {
          role: "builder",
          handler: "builder",
          hydration: "Block E1.4.",
          what: "E1.4",
        },
      ],
      `${wait}: not the one start\n${printed}`,
    );
    for (const secret of secrets) {
      assert.ok(!printed.includes(secret), `${wait}: a secret is printed`);
    }
    if (wait === "saying") {
      assert.ok(
        printed.includes("Turn done: commit 1a2b."),
        `the command does not print what its read took\n${printed}`,
      );
    }
  }
});

// The sixth try (E7.12#35): the last paragraph of "Stop". A build started
// again after a stop finds where it stands as at every start, in the Arch
// stack and the git, never on a turn check list sheet, its ticks or a saying
// from before the stop (E3.8); the stopped turn is over.
test('E7.12: the last paragraph of "Stop" says that a build started again after a stop finds where it stands in the Arch stack and the git, starts no audit and no judge for the turn the stop ended, and spins up the builder of the block that is up', () => {
  const paragraphs = section("handlers/orch.md", "Stop")
    .split(/\n[ \t]*\n/)
    .map((one) => one.trim())
    .filter((one) => one !== "");
  const last = plain(paragraphs[paragraphs.length - 1] ?? "");
  for (const one of [
    "When the build is started again after a stop, you find where it stands as at every start: in the Arch stack and the git",
    "never on a turn check list sheet, by its ticks or by a saying from before the stop",
    "nothing reads a tick to find which block is up",
    "The turn the stop ended is over: you start no audit and no judge for it",
    "you spin up the builder of the block that is up, as the parts The block and On correct find it",
  ]) {
    assert.ok(
      last.includes(plain(one)),
      `the last paragraph of "Stop" of handlers/orch.md does not say: ${one}`,
    );
  }
});

// The seventh try (E7.12#41): the two tells and the say to the person are
// one act. The command of "Stop" that makes them: the one sh block of the
// part that calls say.
function tellCommand(): string {
  const part = section("handlers/orch.md", "Stop");
  const found = [...part.matchAll(/^```sh\n([\s\S]*?)^```/gm)]
    .map((one) => one[1])
    .filter((block) => block.includes("/api/say"));
  assert.equal(
    found.length,
    1,
    '"Stop" of handlers/orch.md has not one command that makes the two tells and the say to the person',
  );
  return found[0];
}

test('E7.12: "Stop" makes the two tells and the say to the person in one command of their own, and the live orch dies only after the say to the person was answered', () => {
  says("handlers/orch.md", "Stop", [
    "The two tells and the say to the person are one act",
    "There is never a tell of the stop in a command that does not say to the person",
    "You die only after the say to the person was answered with its n",
  ]);

  const command = tellCommand();
  const reaching = section("handlers/orch.md", "Reaching Keel");
  const load =
    /^ {4}while IFS= read -r line[\s\S]*?^ {4}done < "\$KEEL_HANDLERS\/\$KEEL_ROLE\.md"$/m
      .exec(reaching)?.[0]
      .replace(/^ {4}/gm, "");
  const login = [...reaching.matchAll(/^```sh\n([\s\S]*?)^```/gm)]
    .map((one) => one[1])
    .find((block) => block.includes("/api/login"));
  assert.ok(load && login, "Reaching Keel has no load or no login");
  assert.ok(
    command.startsWith(`${load}\n${login}`),
    "the command does not start with the load and the login of Reaching Keel",
  );
  assert.equal(
    command.split("/api/say").length - 1,
    3,
    "not three says in the command",
  );
  assert.ok(
    !command.includes("/api/worker/start"),
    "the command starts a worker",
  );
  assert.equal(
    command.split("$KEEL_PASS").length - 1,
    1,
    "the password is used outside the login",
  );
  for (const line of command.slice(load.length + login.length).split("\n")) {
    if (line.includes("$KEEL_TOKEN")) {
      assert.ok(
        line.includes(`<<< "header = \\"Authorization: Bearer $KEEL_TOKEN"\\"`),
        `the token is not given to curl on its standard input: ${line}`,
      );
    }
  }
});

test('E7.12: the command of "Stop" that tells, run as written, tells the other orch and the observer that the build is stopped and that their turn is over, and says to the person on which block the build stands', async () => {
  const fill = (text: string, from: string, to: string): string =>
    text.split(from).join(to);
  const script = fill(
    fill(
      fill(tellCommand(), "<other orch>", "orch-2"),
      "<observer>",
      "observer-3",
    ),
    "<block>",
    "E1.9",
  );
  const password = randomBytes(12).toString("hex");
  const token = randomBytes(12).toString("hex");
  const calls: string[] = [];
  const said: { kind: string; to: string; text: string }[] = [];
  let n = 6;
  const server = createServer((req, res) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      const path = (req.url ?? "").replace(/\?.*$/, "");
      calls.push(path);
      const answer = (status: number, json: unknown) => {
        res.writeHead(status, { "content-type": "application/json" });
        res.end(JSON.stringify(json));
      };
      if (path === "/keel/api/login") {
        answer(200, { token });
      } else if (req.headers.authorization !== `Bearer ${token}`) {
        answer(401, { error: "Sign in." });
      } else if (path === "/keel/api/say") {
        said.push(JSON.parse(body));
        n += 1;
        answer(200, { n });
      } else {
        answer(404, { error: "Not found." });
      }
    });
  });
  await new Promise<void>((done) =>
    server.listen(0, "127.0.0.1", () => done()),
  );
  const { port } = server.address() as AddressInfo;
  const scratch = mkdtempSync(join(tmpdir(), "keel-E7.12-"));
  try {
    writeFileSync(
      join(scratch, "orch.md"),
      `# orch\n\n## Your sign-in\n\norch user: orch-user\norch password: ${password}\n`,
    );
    const printed = await new Promise<string>((done) => {
      const child = spawn("bash", ["-c", script], {
        cwd: scratch,
        env: {
          PATH: process.env.PATH,
          HOME: scratch,
          KEEL_URL: `http://127.0.0.1:${port}/keel`,
          KEEL_WORKER: "orch-1",
          KEEL_ROLE: "orch",
          KEEL_HANDLERS: scratch,
        },
        stdio: ["ignore", "pipe", "pipe"],
      });
      let out = "";
      child.stdout.on("data", (chunk) => (out += chunk));
      child.stderr.on("data", (chunk) => (out += chunk));
      const limit = setTimeout(() => child.kill("SIGKILL"), 30_000);
      child.on("close", () => {
        clearTimeout(limit);
        done(out);
      });
    });
    assert.deepEqual(
      calls,
      ["/keel/api/login", "/keel/api/say", "/keel/api/say", "/keel/api/say"],
      `not the login and then three says\n${printed}`,
    );
    assert.deepEqual(
      said.map((one) => one.to),
      ["orch-2", "observer-3", "person"],
      `not the other orch, the observer and the person\n${printed}`,
    );
    for (const one of said) {
      assert.ok(
        one.kind === "flag" || one.kind === "nudge",
        `not a flag or a nudge: ${one.kind}`,
      );
      assert.ok(!one.text.includes("<"), `a blank is left: ${one.text}`);
    }
    for (const one of said.slice(0, 2)) {
      assert.ok(
        plain(one.text).includes("the build is stopped") &&
          plain(one.text).includes("your turn is over"),
        `the tell to ${one.to} does not say that the build is stopped and that its turn is over: ${one.text}`,
      );
    }
    assert.ok(
      said[2].text.includes("E1.9"),
      `the say to the person does not name the block: ${said[2].text}`,
    );
    for (const answered of ['"n":7', '"n":8', '"n":9']) {
      assert.ok(
        printed.includes(answered),
        `the command does not print the answer ${answered}\n${printed}`,
      );
    }
    for (const secret of [password, token]) {
      assert.ok(!printed.includes(secret), "a secret is printed");
    }
  } finally {
    server.closeAllConnections();
    server.close();
    rmSync(scratch, { recursive: true, force: true });
  }
});
