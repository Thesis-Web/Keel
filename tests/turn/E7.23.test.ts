// Turn test of E7.23: the Arch handlers. handlers/arch/ holds the four
// documents as Arch gives them, ARCH-HANDLER.md, AUDIT-HANDLER.md,
// BUILDER-HANDLER.md and JUDGE-HANDLER.md, unchanged: by the provenance
// E7.23#1, the bytes of the handlers folder of the Arch build live on
// exnulla.com, build 43, whose sha256 are written here. That folder is left
// out of Prettier. At begin the part copies ARCH-HANDLER.md, from the subfolder
// arch/ of the folder of KEEL_HANDLERS, into the folder of copies under the
// name arch.md; where it is missing, begin writes no arch.md and goes on
// (E7.23#1). As in the test of E5.6, the folder of KEEL_HANDLERS has no
// orch.md, so the start of the orch is refused and no headless is started
// here (E0.3). The Arch agent going full agentic, and the orch spinning up an
// architect where the creds file has creds under the role arch, are left to
// live judging (A7).
import { strict as assert } from "node:assert";
import {
  type ChildProcess,
  execFileSync,
  spawn,
  spawnSync,
} from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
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

// The four documents of the handlers folder of Arch, build 43, by sha256.
const arch: Record<string, string> = {
  "ARCH-HANDLER.md":
    "c80658150ee9eac7dc2c6b49f929e7e1d475c47c3630f657b91d64258a4cb2b5",
  "AUDIT-HANDLER.md":
    "ba14f779132348d55ce2a8b37127f83e91a39605dffbc50f45436c6faacf8aa7",
  "BUILDER-HANDLER.md":
    "2a98449339be6819399b4100cb3f7947d51e7cf47d805c781f4930094389924c",
  "JUDGE-HANDLER.md":
    "3e43f0fe64bca5d6196d8da84868d53453c8678aa5ffc493aa4a2a9c2d2b712f",
};

test("E7.23: handlers/arch/ holds the four documents as Arch gives them, unchanged", () => {
  const at = join(root, "handlers/arch");
  assert.deepEqual(readdirSync(at).sort(), Object.keys(arch).sort());
  for (const [name, sum] of Object.entries(arch)) {
    const bytes = readFileSync(join(at, name));
    assert.ok(bytes.length > 0, `handlers/arch/${name} is blank`);
    assert.equal(
      createHash("sha256").update(bytes).digest("hex"),
      sum,
      `handlers/arch/${name} is not as Arch gives it`,
    );
  }
});

test("E7.23: handlers/arch/ is left out of Prettier", () => {
  for (const name of Object.keys(arch)) {
    const ran = spawnSync(
      "npx",
      ["prettier", "--file-info", `handlers/arch/${name}`],
      { cwd: root, encoding: "utf8" },
    );
    assert.equal(ran.status, 0, `${ran.stdout}${ran.stderr}`);
    assert.equal(
      (JSON.parse(ran.stdout) as { ignored: boolean }).ignored,
      true,
      `Prettier is not kept off handlers/arch/${name}`,
    );
  }
});

const scratch = mkdtempSync(join(tmpdir(), "keel-turn-"));
const folder = (name: string): string => {
  const path = join(scratch, name);
  mkdirSync(path, { recursive: true });
  return path;
};
const data = folder("data");
const handlers = folder("handlers");
const repo = folder("the-build");
const remote = folder("remote.git");
for (const name of ["builder", "judge"]) {
  writeFileSync(join(handlers, `${name}.md`), `# ${name}\n`);
}
const archHandler = `# The Arch handler of a test\n\n${randomBytes(8).toString("hex")}\n`;
mkdirSync(join(handlers, "arch"));
writeFileSync(join(handlers, "arch/ARCH-HANDLER.md"), archHandler);

const user = "ria";
const password = randomBytes(12).toString("hex");
const passFile = join(scratch, "ria.pass");
writeFileSync(passFile, `${password}\n`, { mode: 0o600 });
const creds = join(scratch, "creds.json");

const git = (cwd: string, ...args: string[]): string =>
  execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
git(remote, "init", "--bare", "-q");
git(repo, "init", "-q", "-b", "main");
git(repo, "config", "user.name", "a user of a turn test");
git(repo, "config", "user.email", "turn-test@keel.invalid");
writeFileSync(join(repo, "README.md"), "A build.\n");
git(repo, "add", "README.md");
git(repo, "commit", "-q", "-m", "The first commit");
git(repo, "push", "-q", remote, "HEAD:refs/heads/main");

// A command of the form a user gives, naming a program that is on no
// machine: no headless is started here.
const headless = `keel-turn-test-starts-no-headless -p "Read the file {prompt}."`;

let url = "";
let token = "";
const children: ChildProcess[] = [];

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

// `npm run local` with the nine settings of the part (E3.11), once it says
// it is connected; each start has a state folder of its own.
async function startPart(state: string): Promise<ChildProcess> {
  const child = spawn("npm", ["run", "local"], {
    cwd: root,
    env: {
      ...process.env,
      HOME: folder("home"),
      XDG_STATE_HOME: state,
      XDG_RUNTIME_DIR: folder("runtime"),
      KEEL_URL: url,
      KEEL_USER: user,
      KEEL_PASS_FILE: passFile,
      KEEL_CREDS: creds,
      KEEL_HANDLERS: handlers,
      KEEL_HEADLESS: headless,
      KEEL_SYSTEMD: "no",
      KEEL_PIN: undefined,
      KEEL_PIN_BACK: undefined,
    },
    detached: true,
  });
  children.push(child);
  let printed = "";
  child.stdout?.on("data", (chunk: Buffer) => (printed += chunk.toString()));
  child.stderr?.on("data", (chunk: Buffer) => (printed += chunk.toString()));
  for (let i = 0; i < 300 && child.exitCode === null; i += 1) {
    if (printed.includes(`Keel is connected as ${user}. Open ${url}/`)) {
      return child;
    }
    await sleep(100);
  }
  throw new Error(`npm run local did not say it is connected:\n${printed}`);
}

async function begin(): Promise<{ status: number; body: unknown }> {
  const answer = await fetch(`${url}/api/build/start`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
    },
    body: "{}",
  });
  return { status: answer.status, body: await answer.json() };
}

// The folder of copies begin made under a state folder: the one that holds
// builder.md.
function copiesIn(state: string): string {
  const found: string[] = [];
  const walk = (at: string): void => {
    for (const entry of readdirSync(at, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const path = join(at, entry.name);
      if (readdirSync(path).includes("builder.md")) found.push(path);
      walk(path);
    }
  };
  walk(state);
  assert.equal(found.length, 1, found.join(", "));
  return found[0];
}

before(async () => {
  const made = spawnSync(
    "npm",
    ["run", "account", "--", user, "--pass-file", passFile],
    { cwd: root, env: { ...process.env, KEEL_DATA: data }, encoding: "utf8" },
  );
  assert.equal(made.status, 0, `${made.stdout}${made.stderr}`);
  const port = await freePort();
  const app = spawn("npm", ["start"], {
    cwd: root,
    env: {
      ...process.env,
      KEEL_HOST: "127.0.0.1",
      KEEL_PORT: String(port),
      KEEL_DATA: data,
    },
    detached: true,
    stdio: "ignore",
  });
  children.push(app);
  url = `http://127.0.0.1:${port}/keel`;
  let up = false;
  for (let i = 0; i < 300 && !up && app.exitCode === null; i += 1) {
    try {
      up = (await fetch(`${url}/api/version`)).status === 200;
    } catch {
      await sleep(100);
    }
  }
  assert.ok(up, "npm start did not answer");
  writeFileSync(
    creds,
    JSON.stringify({
      arch: `http://127.0.0.1:${await freePort()}`,
      stack: "Keel",
      repo,
      agents: {
        orch: { user: "ria-orch", password: randomBytes(12).toString("hex") },
      },
    }),
    { mode: 0o600 },
  );
  const signedIn = await fetch(`${url}/api/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: user, password }),
  });
  assert.equal(signedIn.status, 200);
  token = ((await signedIn.json()) as { token: string }).token;
});

after(async () => {
  for (const child of children.reverse()) await stop(child);
  rmSync(scratch, { recursive: true, force: true });
});

const refused = {
  status: 502,
  body: { error: "No handler document named orch." },
};

test("E7.23: at begin the part copies ARCH-HANDLER.md of KEEL_HANDLERS/arch/ into the folder of copies as arch.md", async () => {
  const state = folder("state-with");
  const part = await startPart(state);
  try {
    assert.deepEqual(await begin(), refused);
    const copies = copiesIn(state);
    assert.equal(readFileSync(join(copies, "arch.md"), "utf8"), archHandler);
    assert.ok(
      !existsSync(join(handlers, "arch.md")),
      "the folder of KEEL_HANDLERS is written",
    );
    assert.equal(
      readFileSync(join(handlers, "arch/ARCH-HANDLER.md"), "utf8"),
      archHandler,
    );
  } finally {
    await stop(part);
  }
});

test("E7.23: where KEEL_HANDLERS has no arch/ARCH-HANDLER.md, begin writes no arch.md and goes on", async () => {
  rmSync(join(handlers, "arch"), { recursive: true });
  const state = folder("state-without");
  const part = await startPart(state);
  try {
    assert.deepEqual(await begin(), refused);
    const copies = copiesIn(state);
    assert.ok(!existsSync(join(copies, "arch.md")), "begin wrote an arch.md");
    assert.equal(
      readFileSync(join(copies, "builder.md"), "utf8"),
      "# builder\n",
    );
  } finally {
    await stop(part);
  }
});
