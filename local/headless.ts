// The starting of a headless as an instance of its own, and the killing of
// one (E5.2 to E5.5, E5.7). A headless is started on the event start, by the
// command of the user in KEEL_HEADLESS, through the shell, in the folder repo
// of the creds file: under systemd as a transient unit of the user where the
// machine has it (E5.3), or else in a process group of its own; it is not
// ended when the part ends, and Keel keeps none of its output. The part
// remembers the headless it started, in memory, and asks the system at each
// list whether each is alive.
import { spawn, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Worker } from "../app/records.js";

// What the part replies to an order: ok true with what it answers, or ok
// false with the error text.
export type Reply =
  ({ ok: true } & Record<string, unknown>) | { ok: false; error: string };

// What a headless is started with: the settings of the part, the folder of
// the handler documents in use, and the folder repo of the creds file.
export type Setup = {
  url: string;
  handlers: string;
  headless: string;
  systemd: "yes" | "no" | "auto";
  repo: string;
};

// The order start, as the web app sends it, but for the text the headless
// is to read after its handler document, which start() takes on its own:
// machine is the entry of the role in machine of the flow in force (E5.7),
// and model the text of the role in its models, or null where it has none
// (E6.8).
export type Start = {
  role: string;
  handler: string;
  what: string;
  by: string;
  machine: { on: boolean; settings: string } | null;
  model: string | null;
};

// A headless this part started: the Worker, and how the system holds it,
// its unit under systemd or its process group, and its own folder, which
// holds its prompt file, its settings file and, under systemd, the file of
// its environment.
type Started = Worker & { unit: string | null; group: number; folder: string };
const started: Started[] = [];

// How many headless this part has started.
let count = 0;

// The Arch reader of the repo Keel this part runs from: from dist/local/ it
// is ../../arch-reader/arch-read.mjs.
const archRead = join(__dirname, "..", "..", "arch-reader", "arch-read.mjs");

// A value written in a file of an environment so that systemd reads it back
// unchanged: in double quotes, with \, ", ` and $ each after a backslash.
const quoted = (value: string): string =>
  `"${value.replace(/[\\"`$]/g, "\\$&")}"`;

// Whether systemd answers for this user on this machine.
const systemdAnswers = (): boolean =>
  spawnSync("systemctl", ["--user", "show-environment"], { stdio: "ignore" })
    .status === 0;

const fail = (error: string): Reply => ({ ok: false, error });

export async function start(
  setup: Setup,
  order: Start,
  after: string,
): Promise<Reply> {
  const { role, handler } = order;
  if (!/^[a-z0-9-]+$/.test(role) || !/^[a-z0-9-]+$/.test(handler)) {
    return fail(
      "A role and a handler are named in small letters, digits and hyphens.",
    );
  }
  const document = join(setup.handlers, `${handler}.md`);
  if (!existsSync(document) || !statSync(document).isFile()) {
    return fail(`No handler document named ${handler}.`);
  }
  // A role with no entry in machine of the flow in force is refused (the
  // ruling of B42 on E5.7: fail closed); an entry there and off writes no file.
  if (!order.machine) {
    return fail(
      `The role ${role} has no machine settings. Give it its entry in the settings of Keel, on or off.`,
    );
  }
  const on = order.machine.on === true;
  if (on && !setup.headless.includes("{settings}")) {
    return fail(
      `Put {settings} in KEEL_HEADLESS, or turn the machine settings of ${role} off.`,
    );
  }
  const underSystemd =
    setup.systemd === "yes" || (setup.systemd === "auto" && systemdAnswers());
  if (setup.systemd === "yes" && !systemdAnswers()) {
    return fail(
      "KEEL_SYSTEMD is yes and systemd does not answer on this machine.",
    );
  }

  // The worker <role>-<count>: count is how many headless this part has
  // started, this one counted. Its folder is open to this user only.
  const worker = `${role}-${count + 1}`;
  const folder = mkdtempSync(
    join(process.env.XDG_RUNTIME_DIR || tmpdir(), `keel-${worker}-`),
  );
  const prompt = join(folder, `${worker}.prompt`);
  // The handler goes into the prompt without its part "Your sign-in", from
  // that heading to the end: no password is in the prompt file, and the
  // worker reads its sign-in from its copy, $KEEL_HANDLERS/$KEEL_ROLE.md.
  const handlerText = readFileSync(document, "utf8")
    .split(/^## Your sign-in[ \t]*$/m)[0]
    .trimEnd();
  writeFileSync(prompt, `${handlerText}\n\n${after}\n`, { mode: 0o600 });
  let settings = "";
  if (on && order.machine) {
    settings = join(folder, `${worker}.settings`);
    writeFileSync(
      settings,
      order.machine.settings.replaceAll("{repo}", setup.repo),
      { mode: 0o600 },
    );
  }
  // The model of the role in the place of {model}; where the order has none,
  // nothing is put there, and the command of the user decides (E6.8).
  const model = typeof order.model === "string" ? order.model : "";
  const command = setup.headless
    .replaceAll("{prompt}", prompt)
    .replaceAll("{settings}", settings)
    .replaceAll("{model}", model);

  // The environment of the part, less its own sign-in and the path of the
  // creds file, with the six of the headless added. No token and no password.
  const env: NodeJS.ProcessEnv = { ...process.env };
  delete env.KEEL_USER;
  delete env.KEEL_PASS_FILE;
  delete env.KEEL_CREDS;
  Object.assign(env, {
    KEEL_URL: setup.url,
    KEEL_WORKER: worker,
    KEEL_ROLE: role,
    KEEL_HANDLERS: setup.handlers,
    KEEL_PRIVATE: folder,
    KEEL_ARCH_READ: archRead,
  });

  let unit: string | null = null;
  let group = 0;
  try {
    if (underSystemd) {
      // The environment goes to the unit in the file <worker>.env of the
      // folder of the worker, and none of it on the command line, which any
      // user of the machine can read.
      unit = `keel-${worker}`;
      const environment = join(folder, `${worker}.env`);
      writeFileSync(
        environment,
        Object.entries(env)
          .map(([name, value]) => `${name}=${quoted(value ?? "")}\n`)
          .join(""),
        { mode: 0o600 },
      );
      const run = await ran(
        "systemd-run",
        [
          "--user",
          `--unit=${unit}`,
          "--collect",
          `--working-directory=${setup.repo}`,
          "-p",
          `EnvironmentFile=${environment}`,
          "/bin/sh",
          "-c",
          command,
        ],
        env,
      );
      if (run.code !== 0) throw new Error(run.output.trim());
    } else {
      group = await new Promise<number>((done, refused) => {
        const child = spawn(command, {
          shell: true,
          cwd: setup.repo,
          env,
          detached: true,
          stdio: "ignore",
        });
        child.once("error", refused);
        child.once("spawn", () => {
          child.unref();
          done(child.pid as number);
        });
      });
    }
  } catch (error) {
    rmSync(folder, { recursive: true, force: true });
    return fail((error as Error).message);
  }
  count += 1;
  started.push({
    worker,
    role,
    handler,
    by: order.by,
    started: new Date().toISOString(),
    tokens: null,
    where: setup.repo,
    what: order.what,
    unit,
    group,
    folder,
  });
  return { ok: true, worker };
}

// Runs a program and answers its exit code and all it printed.
export function ran(
  program: string,
  args: string[],
  env: NodeJS.ProcessEnv = process.env,
  cwd?: string,
): Promise<{ code: number; output: string }> {
  return new Promise((done) => {
    let output = "";
    const child = spawn(program, args, { cwd, env });
    child.stdout.on("data", (chunk: Buffer) => (output += chunk.toString()));
    child.stderr.on("data", (chunk: Buffer) => (output += chunk.toString()));
    child.once("error", (error) => done({ code: -1, output: error.message }));
    child.once("close", (code) => done({ code: code ?? -1, output }));
  });
}

// Whether a headless this part started is alive at this moment: its unit
// active, or its process group there.
async function isAlive(one: Started): Promise<boolean> {
  if (one.unit !== null) {
    return (
      (await ran("systemctl", ["--user", "is-active", "--quiet", one.unit]))
        .code === 0
    );
  }
  try {
    process.kill(-one.group, 0);
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "EPERM";
  }
}

// Forgets a headless, and removes its own folder with its files: the prompt
// file, the settings file and the file of its environment. The part carries
// each order the moment it comes, so two lists can find the same headless
// dead; the one that comes second finds it forgotten already, and forgets
// nothing in its place.
function forget(one: Started): void {
  const at = started.indexOf(one);
  if (at === -1) return;
  started.splice(at, 1);
  rmSync(one.folder, { recursive: true, force: true });
}

const asWorker = ({
  worker,
  role,
  handler,
  by,
  started: at,
  tokens,
  where,
  what,
}: Started): Worker => ({
  worker,
  role,
  handler,
  by,
  started: at,
  tokens,
  where,
  what,
});

// The event list (E5.4): the living headless, as Worker. One found dead is
// forgotten. Before that, where the machine has /proc, every process of this
// user whose environment still holds the mark of one run in a process group,
// a command its tools left running, is ended, all found before any is ended,
// and then what holds it since: a worker cannot live forever (B8.14). Under
// systemd the unit took its processes with it.
export async function list(): Promise<Worker[]> {
  const dead: Started[] = [];
  for (const one of started) {
    if (!(await isAlive(one))) dead.push(one);
  }
  const grouped = proc ? dead.filter(({ unit }) => unit === null) : [];
  const found = grouped.map(marked);
  for (const pids of found) killed(pids);
  for (const one of grouped) killed(marked(one));
  for (const one of dead) forget(one);
  return started.map(asWorker);
}

const living = async (worker: unknown): Promise<Started | undefined> => {
  await list();
  return started.find((one) => one.worker === worker);
};

// The event tokens (E5.4): the count noted on a living worker.
export async function tokens(worker: unknown, count: unknown): Promise<Reply> {
  const one = await living(worker);
  if (!one) return fail(`No living worker named ${String(worker)}.`);
  one.tokens = typeof count === "number" ? count : one.tokens;
  return { ok: true };
}

// The processes of the machine at this moment, each with its parent and its
// process group.
type Process = { pid: number; parent: number; group: number };
async function processes(): Promise<Process[]> {
  const { output } = await ran("ps", [
    "-A",
    "-o",
    "pid=",
    "-o",
    "ppid=",
    "-o",
    "pgid=",
  ]);
  return output
    .split("\n")
    .map((line) => line.trim().split(/\s+/).map(Number))
    .filter((three) => three.length === 3 && three.every(Number.isInteger))
    .map(([pid, parent, group]) => ({ pid, parent, group }));
}

// Every descendant of a headless run in a process group, found by parent
// PID: the children of the processes of its group, theirs, and so on. A
// command its tools started in a session of its own is one of them.
function descendants(one: Started, all: Process[]): number[] {
  const found = new Set<number>();
  let next = all
    .filter(({ group }) => group === one.group)
    .map(({ pid }) => pid);
  while (next.length > 0) {
    const parents = new Set(next);
    next = all
      .filter(({ pid, parent }) => parents.has(parent) && !found.has(pid))
      .map(({ pid }) => pid);
    for (const pid of next) found.add(pid);
  }
  return [...found];
}

// Whether the machine has /proc, where the environment of each process is
// read.
const proc = existsSync("/proc/self/environ");

// The processes of this user, at this moment, whose environment holds
// KEEL_PRIVATE=<the folder of a headless>: that headless and every process it
// started, whatever their parent, but one that wiped its own environment.
function marked(one: Started): number[] {
  const mark = `KEEL_PRIVATE=${one.folder}`;
  const user = process.getuid?.();
  const found: number[] = [];
  for (const name of readdirSync("/proc")) {
    if (!/^\d+$/.test(name)) continue;
    try {
      if (statSync(`/proc/${name}`).uid !== user) continue;
      const environment = readFileSync(`/proc/${name}/environ`, "utf8");
      if (environment.split("\0").includes(mark)) found.push(Number(name));
    } catch {
      // ended, or not this user's to read
    }
  }
  return found;
}

const killed = (targets: number[]): void => {
  for (const target of targets) {
    try {
      process.kill(target, "SIGKILL");
    } catch {
      // ended already
    }
  }
};

// Ends headless at once, and forgets them: nothing of them is saved. Under
// systemd, the unit of each, with every process of it. Or else the process
// group of each and every process of it, all found before any is ended:
// where the machine has /proc, every process of this user whose environment
// holds KEEL_PRIVATE=<its folder>, looked for once more after, and what
// appeared since ended too; where it has none, every descendant of its group,
// found by parent PID.
async function end(ones: Started[]): Promise<void> {
  const grouped = ones.filter(({ unit }) => unit === null);
  const all = proc ? [] : await processes();
  const found = grouped.map((one) =>
    proc ? marked(one) : descendants(one, all),
  );
  for (const { unit } of ones) {
    if (unit !== null) {
      await ran("systemctl", ["--user", "kill", "--signal=SIGKILL", unit]);
    }
  }
  grouped.forEach((one, i) => killed([-one.group, ...found[i]]));
  if (proc) for (const one of grouped) killed(marked(one));
  for (const one of ones) forget(one);
}

// The event kill (E5.5).
export async function kill(worker: unknown): Promise<Reply> {
  const one = await living(worker);
  if (!one) return fail(`No living worker named ${String(worker)}.`);
  await end([one]);
  return { ok: true };
}

// The event killall (E5.5): every living headless this part started.
export async function killAll(): Promise<Reply> {
  await list();
  const killed = started.map(({ worker }) => worker);
  await end([...started]);
  return { ok: true, killed };
}
