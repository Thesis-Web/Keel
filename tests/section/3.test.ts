// Section test of section 3 (E3.1 to E3.16): the data of Keel. It reads the
// shapes of app/records.ts with the TypeScript compiler, as a file, and runs
// the script `npm run account` with KEEL_DATA in a folder of its own, reading
// the files accounts.json and settings.json it keeps there. It imports no
// module of app/, local/ or mcp/.
// What it does not show here, and leaves to live judging: the data folder
// /home/deploy/keel/data without KEEL_DATA, on the server (E3.2); that no
// value of Keel lets in more than one sign-in, which the routes of section 4
// show; that Keel reads no tick to find which block is up and keeps no list of
// finished lines (E3.8); and what a turn writes in the repo of a build (E3.9),
// which the part of section 5 does.
import { strict as assert } from "node:assert";
import { spawnSync } from "node:child_process";
import { scryptSync } from "node:crypto";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { after, test } from "node:test";
import * as ts from "typescript";

const root = resolve(__dirname, "../../..");
const scratch = mkdtempSync(join(tmpdir(), "keel-section-3-"));
after(() => rmSync(scratch, { recursive: true, force: true }));

const read = (path: string): string => readFileSync(join(root, path), "utf8");

// The TypeScript files under app/, local/ and mcp/.
function codeFiles(): string[] {
  const found: string[] = [];
  const walk = (folder: string): void => {
    for (const entry of readdirSync(join(root, folder), {
      withFileTypes: true,
    })) {
      const path = `${folder}/${entry.name}`;
      if (entry.isDirectory()) walk(path);
      else if (/\.(ts|html)$/.test(entry.name)) found.push(path);
    }
  };
  for (const folder of ["app", "local", "mcp"]) walk(folder);
  return found;
}

function source(path: string): ts.SourceFile {
  return ts.createSourceFile(path, read(path), ts.ScriptTarget.Latest, true);
}

// The names of the types and interfaces a file declares.
function declaredTypes(path: string): string[] {
  const found: string[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node)) {
      found.push(node.name.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(source(path));
  return found;
}

const shapes = [
  "SignIn",
  "Worker",
  "Saying",
  "Creds",
  "LocalSettings",
  "Level",
  "Thing",
  "Permission",
  "Flow",
  "Sheet",
  "Manifold",
];

// Each shape as the lines give it. "exact" is the whole type; "has" names
// fields a later line may add to (Level in E4.3, Flow in E6.8).
const expected: { name: string; check: "exact" | "has"; type: string }[] = [
  {
    name: "SignIn",
    check: "exact",
    type: `{ name: string; kind: "person" | "agent"; level: string; account: string; off: boolean }`,
  },
  {
    name: "Worker",
    check: "exact",
    type: `{ worker: string; role: string; handler: string; by: string; started: string; tokens: number | null; where: string; what: string }`,
  },
  {
    name: "Saying",
    check: "exact",
    type: `{ n: number; kind: "flag" | "nudge"; from: string; to: string; text: string; at: string }`,
  },
  {
    name: "Creds",
    check: "exact",
    type: `{ arch: string; stack: string; repo: string; log?: string; agents: { [role: string]: { user: string; password: string; archUser?: string; archPassword?: string } } }`,
  },
  {
    name: "Level",
    check: "has",
    type: `{ name: string; handler: string | null; spinUp: string[]; spinUpOnlyWhenNoneAlive: boolean; spinDown: boolean; alive: boolean; nudge: string[]; flag: boolean; said: boolean; start: boolean; stop: boolean; sheetNew: boolean; sheet: "none" | "tick" | "read" | "edit"; sheetCommit: boolean; push: boolean; pin: boolean; pinBack: boolean; settings: boolean }`,
  },
  { name: "Thing", check: "exact", type: `{ name: string; creds: string }` },
  {
    name: "Permission",
    check: "exact",
    type: `"no" | "yes" | "read" | "write"`,
  },
  {
    name: "Flow",
    check: "has",
    type: `{ name: string; levels: Level[]; permissions: Record<string, Record<string, Permission>>; machine: Record<string, { on: boolean; settings: string }>; tasks: { role: string; task: string }[] }`,
  },
  {
    name: "Sheet",
    check: "exact",
    type: `{ turn: number; block: string; tasks: { role: string; task: string; ticked: string | null; by: string | null }[] }`,
  },
  {
    name: "Manifold",
    check: "exact",
    type: `{ app: "keel"; seams: Record<string, { use: "own" | "plugged"; app: string | null }> }`,
  },
];

// Compiles, apart from the repo, a file that holds each shape against its
// type, and answers the errors by shape.
function checkShapes(): { errors: string[]; localSettings: number } {
  const folder = mkdtempSync(join(scratch, "shapes-"));
  const records = relative(folder, join(root, "app/records.js"));
  const spec = JSON.stringify(
    records.startsWith(".") ? records : `./${records}`,
  );
  const lines = [
    `import type { ${shapes.join(", ")} } from ${spec};`,
    `type Flat<T> = { [K in keyof T]: T[K] };`,
    `type Same<A, B> = (<T>() => T extends Flat<A> ? 1 : 2) extends <T>() => T extends Flat<B> ? 1 : 2 ? true : false;`,
    `export type Nine = LocalSettings;`,
  ];
  const at = new Map<number, string>();
  for (const { name, check, type } of expected) {
    at.set(lines.length, name);
    const of = check === "exact" ? name : `Pick<${name}, keyof Flat<${type}>>`;
    lines.push(
      `export const ${name.toLowerCase()}: Same<${of}, ${type}> = true;`,
    );
  }
  const file = join(folder, "shapes.ts");
  writeFileSync(file, `${lines.join("\n")}\n`);
  const program = ts.createProgram([file], {
    strict: true,
    noEmit: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    types: [],
    skipLibCheck: true,
  });
  const errors = ts.getPreEmitDiagnostics(program).map((diagnostic) => {
    const text = ts.flattenDiagnosticMessageText(diagnostic.messageText, " ");
    if (diagnostic.file?.fileName !== file || diagnostic.start === undefined) {
      return text;
    }
    const { line } = diagnostic.file.getLineAndCharacterOfPosition(
      diagnostic.start,
    );
    return `${at.get(line) ?? `line ${line + 1}`}: ${text}`;
  });
  const checker = program.getTypeChecker();
  const own = program.getSourceFile(file);
  let localSettings = -1;
  own?.forEachChild((node) => {
    if (ts.isTypeAliasDeclaration(node) && node.name.text === "Nine") {
      localSettings = checker.getPropertiesOfType(
        checker.getTypeAtLocation(node.name),
      ).length;
    }
  });
  return { errors, localSettings };
}

// Every object inside a JSON value.
function objects(value: unknown): Record<string, unknown>[] {
  if (Array.isArray(value)) return value.flatMap(objects);
  if (value === null || typeof value !== "object") return [];
  const object = value as Record<string, unknown>;
  return [object, ...Object.values(object).flatMap(objects)];
}

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value === null || typeof value !== "object") return [];
  return Object.values(value).flatMap(strings);
}

function decodings(text: string, raw: boolean): Buffer[] {
  const found = raw ? [Buffer.from(text, "utf8")] : [];
  if (/^([0-9a-f]{2})+$/i.test(text)) found.push(Buffer.from(text, "hex"));
  if (/^[A-Za-z0-9+/_-]+={0,2}$/.test(text)) {
    found.push(Buffer.from(text, "base64"));
  }
  return found;
}

// Whether a kept sign-in holds the scrypt hash of the password with a salt
// it also holds, in whatever text the file writes them.
function hashedWith(kept: Record<string, unknown>, password: string): boolean {
  const own = new Set([kept.name, kept.kind, kept.level, kept.account]);
  const parts = strings(kept)
    .filter((text) => !own.has(text))
    .flatMap((text) => [text, ...text.split(/[$:.]/)])
    .filter((text) => text.length >= 8);
  for (const hash of parts) {
    for (const key of decodings(hash, false)) {
      if (key.length < 16) continue;
      for (const salt of parts) {
        if (salt === hash) continue;
        for (const bytes of decodings(salt, true)) {
          if (scryptSync(password, bytes, key.length).equals(key)) return true;
        }
      }
    }
  }
  return false;
}

const data = join(scratch, "data");
const passes = join(scratch, "passes");
mkdirSync(data);
mkdirSync(passes);

function passFile(name: string, password: string): string {
  const file = join(passes, name);
  writeFileSync(file, `${password}\n`, { mode: 0o600 });
  return file;
}

// `npm run account -- ...` on the data folder of this test.
function account(...args: string[]): { status: number | null; out: string } {
  const run = spawnSync("npm", ["run", "account", "--", ...args], {
    cwd: root,
    env: { ...process.env, KEEL_DATA: data },
    encoding: "utf8",
  });
  return { status: run.status, out: `${run.stdout}${run.stderr}` };
}

const kept = (file: string): unknown =>
  JSON.parse(readFileSync(join(data, file), "utf8"));

function signIn(name: string): Record<string, unknown> {
  const found = objects(kept("accounts.json")).filter(
    (object) => object.name === name && "kind" in object,
  );
  assert.equal(
    found.length,
    1,
    `accounts.json holds ${found.length} of ${name}`,
  );
  return found[0];
}

test("section 3: app/records.ts holds the shapes, as types, and no code that runs", () => {
  const file = source("app/records.ts");
  for (const statement of file.statements) {
    assert.ok(
      ts.isTypeAliasDeclaration(statement) ||
        ts.isInterfaceDeclaration(statement) ||
        (ts.isExportDeclaration(statement) && statement.isTypeOnly),
      `app/records.ts holds more than types: ${statement.getText().slice(0, 60)}`,
    );
  }
  const declared = declaredTypes("app/records.ts");
  for (const name of shapes) assert.ok(declared.includes(name), name);
});

test("section 3: each shape is the one its line gives, and LocalSettings has one field for each of the nine settings", () => {
  const { errors, localSettings } = checkShapes();
  assert.deepEqual(errors, []);
  assert.equal(localSettings, 9);
});

test("section 3: app/, local/ and mcp/ take their shapes from app/records.ts, and declare none for the stack, a verdict, a provenance or a handoff", () => {
  for (const path of codeFiles().filter((path) => path.endsWith(".ts"))) {
    const declared = declaredTypes(path);
    if (path !== "app/records.ts") {
      assert.deepEqual(
        declared.filter((name) => shapes.includes(name)),
        [],
        `${path} declares a shape of app/records.ts`,
      );
    }
    assert.deepEqual(
      declared.filter((name) =>
        /verdict|provenance|handoff|hand-off|^pins?$|^(stack|spec)?line$/i.test(
          name,
        ),
      ),
      [],
      path,
    );
  }
});

test("section 3: the five verdict words are in no code, and the web app never takes the creds file", () => {
  for (const path of codeFiles()) {
    assert.doesNotMatch(
      read(path),
      /\b(regression|progression|superseded)\b/i,
      path,
    );
    if (path.startsWith("app/")) {
      assert.doesNotMatch(read(path), /KEEL_CREDS/, path);
    }
  }
});

test("section 3: app/router.ts holds the array, one Map, in memory only", () => {
  const router = read("app/router.ts");
  assert.match(router, /\bMap\b/);
  const file = source("app/router.ts");
  const named: string[] = [];
  file.forEachChild((node) => {
    if (
      ts.isImportDeclaration(node) &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      named.push(node.moduleSpecifier.text);
    }
  });
  assert.deepEqual(
    named.filter((name) => /^(node:)?fs(\/promises)?$/.test(name)),
    [],
  );
});

test("section 3: npm run account makes the account of a person, keeping a salt and the scrypt hash and no password", () => {
  const first = "first-secret-of-ann";
  const made = account("ann", "--pass-file", passFile("ann", first));
  assert.equal(made.status, 0, made.out);
  const ann = signIn("ann");
  assert.equal(ann.kind, "person");
  assert.equal(ann.account, "ann");
  assert.equal(ann.level, "owner");
  assert.equal(ann.off, false);
  assert.ok(hashedWith(ann, first), "no salt and scrypt hash of the password");

  const file = readFileSync(join(data, "accounts.json"), "utf8");
  for (const shown of [
    first,
    Buffer.from(first).toString("hex"),
    Buffer.from(first).toString("base64"),
  ]) {
    assert.ok(!file.includes(shown), "accounts.json holds the password");
  }

  // The same password on another account: a salt of its own.
  const bea = account("bea", "--pass-file", passFile("bea", first));
  assert.equal(bea.status, 0, bea.out);
  const beaKept = strings(signIn("bea"));
  const annKept = new Set(strings(signIn("ann")));
  assert.ok(
    beaKept
      .filter((text) => !["bea", "person", "owner"].includes(text))
      .every((text) => !annKept.has(text)),
    "two sign-ins share a salt",
  );

  // Again on ann: the password is set again, and ann is still one sign-in.
  const second = "second-secret-of-ann";
  const again = account("ann", "--pass-file", passFile("ann-2", second));
  assert.equal(again.status, 0, again.out);
  const reset = signIn("ann");
  assert.ok(hashedWith(reset, second));
  assert.ok(!hashedWith(reset, first));
});

test("section 3: with --under and --level, npm run account makes an agent under that account", () => {
  const password = "secret-of-the-builder-of-ann";
  const made = account(
    "ann-builder",
    "--pass-file",
    passFile("ann-builder", password),
    "--under",
    "ann",
    "--level",
    "builder",
  );
  assert.equal(made.status, 0, made.out);
  const agent = signIn("ann-builder");
  assert.equal(agent.kind, "agent");
  assert.equal(agent.account, "ann");
  assert.equal(agent.level, "builder");
  assert.equal(agent.off, false);
  assert.ok(hashedWith(agent, password));
});

// The seven levels of E3.13, by the doors each is given; every other is shut.
const shut = {
  spinUp: [] as string[],
  spinUpOnlyWhenNoneAlive: false,
  spinDown: false,
  alive: false,
  nudge: [] as string[],
  flag: false,
  said: false,
  start: false,
  stop: false,
  sheetNew: false,
  sheet: "none",
  sheetCommit: false,
  push: false,
  pin: false,
  pinBack: false,
  settings: false,
};
const levels: Record<string, typeof shut & { handler: string | null }> = {
  owner: {
    ...shut,
    handler: null,
    spinUp: ["*"],
    spinDown: true,
    alive: true,
    nudge: ["*", "person"],
    flag: true,
    said: true,
    start: true,
    stop: true,
    sheetNew: true,
    sheet: "edit",
    sheetCommit: true,
    push: true,
    pin: true,
    pinBack: true,
    settings: true,
  },
  arch: { ...shut, handler: "arch", nudge: ["*"], flag: true, sheet: "edit" },
  orch: {
    ...shut,
    handler: "orch",
    spinUp: ["*"],
    spinDown: true,
    alive: true,
    nudge: ["*", "person"],
    flag: true,
    stop: true,
    sheetNew: true,
    sheet: "tick",
    pinBack: true,
  },
  builder: {
    ...shut,
    handler: "builder",
    nudge: ["audit", "orch"],
    flag: true,
    sheet: "tick",
  },
  audit: {
    ...shut,
    handler: "audit",
    nudge: ["builder", "judge", "orch"],
    flag: true,
    sheet: "tick",
    push: true,
  },
  judge: {
    ...shut,
    handler: "judge",
    nudge: ["audit", "orch"],
    flag: true,
    sheet: "tick",
    pin: true,
    pinBack: true,
  },
  observer: {
    ...shut,
    handler: "observer",
    spinUp: ["orch"],
    spinUpOnlyWhenNoneAlive: true,
    alive: true,
    nudge: ["judge", "builder", "audit", "orch", "person"],
    said: true,
    sheet: "read",
    sheetCommit: true,
  },
};

const permissions = {
  orch: { keel: "yes", arch: "read", git: "read", "live-host": "no" },
  builder: { keel: "yes", arch: "read", git: "write", "live-host": "no" },
  audit: { keel: "yes", arch: "write", git: "write", "live-host": "no" },
  judge: { keel: "yes", arch: "write", git: "write", "live-host": "yes" },
  observer: { keel: "yes", arch: "read", git: "read", "live-host": "no" },
  arch: { keel: "yes", arch: "write", git: "no", "live-host": "no" },
};

const tasks = [
  ["orch", "builder spun up on the block"],
  ["orch", "audit and judge hydrated"],
  ["orch", "next builder spun up"],
  ["orch", "handed off to the other orch"],
  ["builder", "tests of the block made first"],
  ["builder", "block built and checked with its tests"],
  ["builder", "work committed"],
  ["builder", "work pinned to its lines"],
  ["audit", "Prettier, lint and type checks run on the commit"],
  ["audit", "work pushed"],
  ["audit", "judge finished its job"],
  ["judge", "push accepted by the git"],
  ["judge", "CI and CD reports read"],
  ["judge", "pin pushed"],
  ["judge", "tested live"],
  ["judge", "verdict written"],
  ["judge", "provenance written where needed"],
];

const sorted = (list: unknown): string[] => [...(list as string[])].sort();

test("section 3: settings.json keeps for each account the flow typical, its things and its manifold, readable by the user only", () => {
  const file = join(data, "settings.json");
  assert.equal(
    statSync(file).mode & 0o077,
    0,
    "settings.json is open to others",
  );
  const all = objects(kept("settings.json"));

  // ann and bea are accounts; ann-builder is an agent and has none.
  const manifolds = all.filter(
    (object) => object.app === "keel" && "seams" in object,
  );
  assert.equal(manifolds.length, 2);
  for (const manifold of manifolds) {
    assert.deepEqual(manifold, {
      app: "keel",
      seams: {
        "sign-in": { use: "own", app: null },
        stack: { use: "own", app: null },
        git: { use: "plugged", app: "arch" },
        handlers: { use: "own", app: null },
        build: { use: "own", app: null },
        watch: { use: "own", app: null },
      },
    });
  }

  const flows = all.filter(
    (object) => object.name === "typical" && Array.isArray(object.levels),
  );
  assert.equal(flows.length, 2);
  for (const flow of flows) {
    const byName = new Map(
      (flow.levels as Record<string, unknown>[]).map((level) => [
        level.name,
        level,
      ]),
    );
    assert.deepEqual([...byName.keys()].sort(), Object.keys(levels).sort());
    for (const [name, doors] of Object.entries(levels)) {
      const level = byName.get(name) as Record<string, unknown>;
      for (const [door, value] of Object.entries(doors)) {
        if (Array.isArray(value)) {
          assert.deepEqual(
            sorted(level[door]),
            sorted(value),
            `${name} ${door}`,
          );
        } else {
          assert.equal(level[door], value, `${name} ${door}`);
        }
      }
    }
    assert.deepEqual(flow.permissions, permissions);
    assert.deepEqual(
      (flow.tasks as { role: string; task: string }[]).map(({ role, task }) => [
        role,
        task.toLowerCase(),
      ]),
      tasks.map(([role, task]) => [role, task.toLowerCase()]),
    );
  }

  // The things of each account: keel, arch, git and live-host to start.
  const thingLists = all
    .flatMap((object) => Object.values(object))
    .filter(
      (value): value is Record<string, unknown>[] =>
        Array.isArray(value) &&
        value.length > 0 &&
        value.every(
          (item) =>
            item !== null &&
            typeof item === "object" &&
            "name" in item &&
            "creds" in item,
        ),
    );
  assert.equal(thingLists.length, 2);
  for (const list of thingLists) {
    assert.deepEqual(list.map((thing) => thing.name).sort(), [
      "arch",
      "git",
      "keel",
      "live-host",
    ]);
  }
});
