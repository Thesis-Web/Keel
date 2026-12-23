// The start of the part of Keel on the machine of the user, which reaches the
// web app through the API (E5.1). It reads its nine settings, signs in to the
// web app as the user, holds the stream open and answers the orders that come
// down it: start, list, tokens, kill and killall by local/headless.ts, begin
// (E5.6), and the doors of the git in the folder repo of the creds file
// (E5.8). It keeps its token in memory only, and starts no headless until it
// is ordered to.
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { basename, join } from "node:path";
import type { Creds, LocalSettings, Sheet } from "../app/records.js";
import {
  type Reply,
  type Setup,
  type Start,
  kill,
  killAll,
  list,
  ran,
  start,
  tokens,
} from "./headless.js";

function fail(text: string): never {
  console.error(text);
  process.exit(1);
}

// The nine settings (E3.11), from the environment of the part.
const env = process.env;
const systemd = env.KEEL_SYSTEMD || "auto";
if (systemd !== "yes" && systemd !== "no" && systemd !== "auto") {
  fail("Set KEEL_SYSTEMD to yes, no or auto.");
}
const settings: LocalSettings = {
  url: (env.KEEL_URL || "https://exnulla.com/keel").replace(/\/+$/, ""),
  user: env.KEEL_USER || undefined,
  passFile: env.KEEL_PASS_FILE || undefined,
  creds: env.KEEL_CREDS || undefined,
  handlers: env.KEEL_HANDLERS || join(__dirname, "..", "..", "handlers"),
  headless: env.KEEL_HEADLESS || undefined,
  systemd,
  pin: env.KEEL_PIN || undefined,
  pinBack: env.KEEL_PIN_BACK || undefined,
};
const { url, user, passFile, creds: credsFile, headless } = settings;
if (user === undefined || passFile === undefined) {
  fail("Set KEEL_USER and KEEL_PASS_FILE to your sign-in in Keel.");
}
if (credsFile === undefined) {
  fail("Set KEEL_CREDS to the path of your creds file.");
}
if (headless === undefined || !headless.includes("{prompt}")) {
  fail(
    "Set KEEL_HEADLESS to the command that starts one headless, with {prompt} in it.",
  );
}

const text = (value: unknown): value is string => typeof value === "string";

// The creds file (E3.10) as it is, and as Creds, or null where it cannot be
// read as Creds or another user of the machine can read it.
function readCreds(path: string): { creds: Creds; as: string } | null {
  try {
    const file = statSync(path);
    if (file.uid !== process.getuid?.() || (file.mode & 0o044) !== 0) {
      return null;
    }
    const as = readFileSync(path, "utf8");
    const creds = JSON.parse(as) as Creds;
    const agents = Object.values(creds.agents ?? {}) as unknown[];
    const agent = (one: unknown): boolean => {
      const { user, password, archUser, archPassword } = (one ?? {}) as Record<
        string,
        unknown
      >;
      return (
        text(user) &&
        text(password) &&
        (archUser === undefined || text(archUser)) &&
        (archPassword === undefined || text(archPassword))
      );
    };
    const fits =
      text(creds.arch) &&
      text(creds.stack) &&
      text(creds.repo) &&
      (creds.log === undefined || text(creds.log)) &&
      typeof creds.agents === "object" &&
      !Array.isArray(creds.agents) &&
      agents.every(agent);
    return fits ? { creds, as } : null;
  } catch {
    return null;
  }
}
const notCreds = `${credsFile} is not a creds file that only you can read.`;
const read = readCreds(credsFile) ?? fail(notCreds);

// What a headless is started with. After begin, the handler documents in use
// are the copies of this build (E5.6).
const setup: Setup = {
  url,
  handlers: settings.handlers,
  headless,
  systemd,
  repo: read.creds.repo,
};

// The sign-in of the user, and its token, held in memory only.
let token: string | null = null;

async function signIn(): Promise<string> {
  const password = readFileSync(passFile as string, "utf8")
    .split("\n")[0]
    .replace(/\r$/, "");
  const answer = await fetch(`${url}/api/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: user, password }),
  });
  const body = (await answer.json().catch(() => ({}))) as Record<
    string,
    unknown
  >;
  if (answer.status === 200 && text(body.token)) return body.token;
  // A refusal of the web app itself holds its error text (E4.1); any other
  // answer, as a page from a front, is taken as a dropped connection.
  if (text(body.error)) fail(body.error);
  throw new Error(String(answer.status));
}

// Sends the web app the reply to an order, signing in again where the token
// is refused.
async function reply(ask: unknown, answer: Reply): Promise<void> {
  for (let again = 0; again < 2; again += 1) {
    token ??= await signIn();
    const sent = await fetch(`${url}/api/local/reply`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ ...answer, ask }),
    });
    await sent.text();
    if (sent.status !== 401) return;
    token = null;
  }
}

// The event begin (E5.6): the user says go. The first orch is started as any
// headless is started, on the model of the orch in the flow in force (E6.8).
async function begin(
  machine: Start["machine"],
  model: Start["model"],
): Promise<Reply> {
  if ((await list()).length > 0) {
    return {
      ok: false,
      error: "A build is running on this machine. Stop it first.",
    };
  }
  const again = readCreds(credsFile as string);
  if (!again) return { ok: false, error: notCreds };
  const state = env.XDG_STATE_HOME || join(homedir(), ".local", "state");
  const copies = join(state, "keel", basename(again.creds.repo));
  mkdirSync(copies, { recursive: true, mode: 0o700 });
  chmodSync(copies, 0o700);
  // Every file of an earlier build's copies is removed first, so the folder
  // holds only the copies of this build: no old "Your sign-in" and no arch.md
  // where ARCH-HANDLER.md is missing (the architect, 08:18 UTC 12-22).
  for (const entry of readdirSync(copies, { withFileTypes: true })) {
    if (!entry.isDirectory()) unlinkSync(join(copies, entry.name));
  }
  for (const entry of readdirSync(settings.handlers, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const copy = join(copies, entry.name);
    copyFileSync(join(settings.handlers, entry.name), copy);
    chmodSync(copy, 0o600);
  }
  // The Arch handler (E7.23): ARCH-HANDLER.md of the subfolder arch/ is copied
  // as arch.md, so that the orch can name it; where it is missing, begin
  // writes no arch.md and goes on.
  const archHandler = join(settings.handlers, "arch", "ARCH-HANDLER.md");
  if (existsSync(archHandler)) {
    const copy = join(copies, "arch.md");
    copyFileSync(archHandler, copy);
    chmodSync(copy, 0o600);
  }
  setup.handlers = copies;
  setup.repo = again.creds.repo;
  return start(
    setup,
    { role: "orch", handler: "orch", what: "", by: "user", machine, model },
    `First orch. The user said go. The copies of the handlers of this build are in ${copies}. The creds of this build are:\n${again.as}`,
  );
}

// The lines of the creds of a thing, NAME=value, as an environment.
function linesOf(creds: unknown): NodeJS.ProcessEnv {
  const added: NodeJS.ProcessEnv = {};
  for (const line of String(creds ?? "").split("\n")) {
    const at = line.indexOf("=");
    if (at > 0) added[line.slice(0, at).trim()] = line.slice(at + 1);
  }
  return added;
}

// pin and pinback (E5.8): the command of the user through the shell, in the
// repo, with the lines of the creds it was sent added to the environment.
async function pin(
  command: string | undefined,
  missing: string,
  commit: string,
  creds: unknown,
): Promise<Reply> {
  if (command === undefined) return { ok: false, error: missing };
  const run = await ran(
    "/bin/sh",
    ["-c", command.replaceAll("{commit}", commit)],
    { ...process.env, ...linesOf(creds) },
    setup.repo,
  );
  return { ok: run.code === 0, output: run.output } as Reply;
}

const git = (...args: string[]): ReturnType<typeof ran> =>
  ran("git", args, process.env, setup.repo);

// sheet (E5.8): the turn check list written as text to log/turns/, that one
// file committed, and pushed only where the remote's branch is the commit
// it was committed on. The count of turns starts at 1 again when Keel
// restarts: where turn-<n>.md is already there, in the folder or in the
// index of the git, the sheet goes to turn-<n>-<k>.md with the lowest k from
// 2 that is not there, so that no committed check list is written over.
async function sheet(
  turn: Sheet,
  remote: string,
  branch: string,
): Promise<Reply> {
  // Where git cannot say, the name counts as not there: the add that
  // follows fails, and the reply carries the words of git.
  const there = async (name: string): Promise<boolean> => {
    if (existsSync(join(setup.repo, name))) return true;
    const index = await git("ls-files", "--", name);
    return index.code === 0 && index.output.trim() !== "";
  };
  let file = `log/turns/turn-${turn.turn}.md`;
  for (let k = 2; await there(file); k += 1) {
    file = `log/turns/turn-${turn.turn}-${k}.md`;
  }
  const lines = [`# Turn ${turn.turn} check list: ${turn.block}`, ""];
  for (const { role, task, ticked, by } of turn.tasks) {
    lines.push(
      ticked === null
        ? `- [ ] ${role}: ${task}`
        : `- [x] ${role}: ${task} · ${ticked} · ${by ?? ""}`,
    );
  }
  mkdirSync(join(setup.repo, "log", "turns"), { recursive: true });
  writeFileSync(join(setup.repo, file), `${lines.join("\n")}\n`);
  const base = await git("rev-parse", "HEAD");
  for (const step of [
    ["add", "--", file],
    [
      "commit",
      "-q",
      "-m",
      `Turn ${turn.turn} check list`,
      "--only",
      "--",
      file,
    ],
  ]) {
    const run = await git(...step);
    if (run.code !== 0) {
      // Where the add or the commit fails, the part takes back its own add
      // and its own file, so that the index and the folder are as it found
      // them.
      if (step[0] === "commit") await git("rm", "--cached", "-q", "--", file);
      unlinkSync(join(setup.repo, file));
      return { ok: false, error: run.output.trim() };
    }
  }
  const commit = (await git("rev-parse", "HEAD")).output.trim();
  const held = await git("ls-remote", remote, `refs/heads/${branch}`);
  let pushed = false;
  if (held.code === 0 && held.output.split(/\s/)[0] === base.output.trim()) {
    const push = await git("push", remote, `${commit}:refs/heads/${branch}`);
    pushed = push.code === 0;
  }
  return { ok: true, commit, pushed };
}

// push (E5.8, E6.9): the commit to the branch of the remote. Where the check
// of git that the tests came first is off, the same commit goes first to the
// ref refs/keel/tests-first-off/<the full commit> of the remote, so that the
// runner of git leaves the check of the order out for that push; where that
// push is refused, the branch is not pushed.
async function pushBranch(
  commit: string,
  remote: string,
  branch: string,
  testsFirst: boolean,
): Promise<Reply> {
  let output = "";
  if (!testsFirst) {
    const off = await git(
      "push",
      remote,
      `${commit}:refs/keel/tests-first-off/${commit}`,
    );
    output = off.output;
    if (off.code !== 0) return { ok: true, accepted: false, output };
  }
  const run = await git("push", remote, `${commit}:refs/heads/${branch}`);
  return { ok: true, accepted: run.code === 0, output: output + run.output };
}

// One order from the web app, and the reply of the part to it.
async function carry(
  name: string,
  data: Record<string, unknown>,
): Promise<void> {
  let answer: Reply;
  if (name === "start") {
    answer = await start(
      setup,
      data as unknown as Start,
      String(data.hydration ?? ""),
    );
  } else if (name === "list") answer = { ok: true, workers: await list() };
  else if (name === "tokens") answer = await tokens(data.worker, data.tokens);
  else if (name === "kill") answer = await kill(data.worker);
  else if (name === "killall") answer = await killAll();
  else if (name === "begin") {
    answer = await begin(
      (data.machine ?? null) as Start["machine"],
      typeof data.model === "string" ? data.model : null,
    );
  } else if (name === "push") {
    answer = await pushBranch(
      String(data.commit),
      String(data.remote),
      String(data.branch),
      data.testsFirst !== false,
    );
  } else if (name === "pin") {
    answer = await pin(
      settings.pin,
      "Set KEEL_PIN to the command that pushes the pin.",
      String(data.commit),
      data.creds,
    );
  } else if (name === "pinback") {
    answer = await pin(
      settings.pinBack,
      "Set KEEL_PIN_BACK to the command that moves the pin back.",
      "",
      data.creds,
    );
  } else if (name === "sheet") {
    answer = await sheet(
      data.sheet as Sheet,
      String(data.remote),
      String(data.branch),
    );
  } else return;
  await reply(data.ask, answer);
}

// Reads the stream until it ends: each order is one event with a name and
// one line of JSON.
async function orders(body: ReadableStream<Uint8Array>): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let held = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return;
    held += decoder.decode(value, { stream: true });
    let end: number;
    while ((end = held.search(/\r?\n\r?\n/)) !== -1) {
      let name = "message";
      let data = "";
      for (const line of held.slice(0, end).split(/\r?\n/)) {
        if (line.startsWith("event:")) name = line.slice(6).trim();
        else if (line.startsWith("data:")) data = line.slice(5).trim();
      }
      held = held.slice(end).replace(/^\r?\n\r?\n/, "");
      if (data !== "") {
        void carry(name, JSON.parse(data) as Record<string, unknown>).catch(
          () => undefined,
        );
      }
    }
  }
}

// Signs in, opens the stream and holds it; when it ends, opens it again,
// signing in again where the token is refused. Nothing here is on a clock.
async function connect(): Promise<void> {
  let first = true;
  for (;;) {
    try {
      token ??= await signIn();
      const stream = await fetch(`${url}/api/local/stream`, {
        headers: { authorization: `Bearer ${token}` },
      });
      if (stream.status === 401) {
        await stream.text();
        token = null;
        continue;
      }
      if (stream.status !== 200 || !stream.body) {
        const body = (await stream.json().catch(() => ({}))) as {
          error?: unknown;
        };
        if (text(body.error)) fail(body.error);
        throw new Error(String(stream.status));
      }
      if (first) {
        console.log(`Keel is connected as ${user}. Open ${url}/`);
        first = false;
      }
      await orders(stream.body);
    } catch (error) {
      if (first) fail((error as Error).message);
    }
  }
}

void connect();
