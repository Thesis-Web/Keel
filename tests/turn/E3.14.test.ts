// Turn test of E3.14: the types Thing, Permission and Flow in app/records.ts
// (Flow with the fields the line gives; a later line may add to them), and
// app/settings.ts, which keeps for each account, from the moment the script
// account makes it, in settings.json of the data folder, readable by the user
// of the service only: its flows, the first named typical with the
// permissions of the line, keyed by the roles, the levels that have a
// handler; the name of the flow in force; its things, keel, arch, git and
// live-host, with their creds; the remote and the branch of its git setup;
// and its manifold. Run with KEEL_DATA in a scratch folder; an agent is not an
// account and has none. That Keel enforces a permission where it holds the
// door is shown by the routes of section 4.
import { strict as assert } from "node:assert";
import { spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { after, test } from "node:test";
import * as ts from "typescript";

const root = resolve(__dirname, "../../..");

// Compiles, apart from the repo, a file that holds a shape of app/records.ts
// to the type its line gives, and answers the errors. With has, it asks only
// for the fields the line gives, which a later line may add to.
function same(
  names: string[],
  name: string,
  type: string,
  has = false,
): string[] {
  const folder = mkdtempSync(join(tmpdir(), "keel-shape-"));
  try {
    const records = relative(folder, join(root, "app/records.js"));
    const spec = JSON.stringify(
      records.startsWith(".") ? records : `./${records}`,
    );
    const of = has ? `Pick<${name}, keyof Flat<${type}>>` : name;
    const file = join(folder, "shape.ts");
    writeFileSync(
      file,
      [
        `import type { ${names.join(", ")} } from ${spec};`,
        `type Flat<T> = { [K in keyof T]: T[K] };`,
        `type Same<A, B> = (<T>() => T extends Flat<A> ? 1 : 2) extends <T>() => T extends Flat<B> ? 1 : 2 ? true : false;`,
        `export const same: Same<${of}, ${type}> = true;`,
        ``,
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
    return ts
      .getPreEmitDiagnostics(program)
      .map((one) => ts.flattenDiagnosticMessageText(one.messageText, " "));
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

const scratch = mkdtempSync(join(tmpdir(), "keel-settings-"));
after(() => rmSync(scratch, { recursive: true, force: true }));
const data = join(scratch, "data");
mkdirSync(data);

// `npm run account -- ...` with KEEL_DATA in the scratch folder of this test.
function account(...args: string[]): void {
  const name = args[0];
  const pass = join(scratch, `${name}.pass`);
  writeFileSync(pass, `a-password-of-${name}\n`, { mode: 0o600 });
  const run = spawnSync(
    "npm",
    ["run", "account", "--", name, "--pass-file", pass, ...args.slice(1)],
    { cwd: root, env: { ...process.env, KEEL_DATA: data }, encoding: "utf8" },
  );
  assert.equal(run.status, 0, `${run.stdout}${run.stderr}`);
}

// Two accounts of people, and an agent under one of them.
account("fern");
account("gus");
account("fern-judge", "--under", "fern", "--level", "judge");

// Every object inside settings.json.
function objects(value: unknown): Record<string, unknown>[] {
  if (Array.isArray(value)) return value.flatMap(objects);
  if (value === null || typeof value !== "object") return [];
  const object = value as Record<string, unknown>;
  return [object, ...Object.values(object).flatMap(objects)];
}
const settings = (): Record<string, unknown>[] =>
  objects(JSON.parse(readFileSync(join(data, "settings.json"), "utf8")));

// The flows named typical, one for each account.
const typicals = (): Record<string, unknown>[] =>
  settings().filter(
    (object) => object.name === "typical" && Array.isArray(object.levels),
  );

test("E3.14: the types Thing, Permission and Flow", () => {
  assert.deepEqual(
    same(["Thing"], "Thing", `{ name: string; creds: string }`),
    [],
  );
  assert.deepEqual(
    same(["Permission"], "Permission", `"no" | "yes" | "read" | "write"`),
    [],
  );
  assert.deepEqual(
    same(
      ["Flow", "Level", "Permission"],
      "Flow",
      `{ name: string; levels: Level[]; permissions: Record<string, Record<string, Permission>>; machine: Record<string, { on: boolean; settings: string }>; tasks: { role: string; task: string }[] }`,
      true,
    ),
    [],
  );
});

test("E3.14: settings.json is readable by the user of the service only", () => {
  const mode = statSync(join(data, "settings.json")).mode;
  assert.equal(
    mode & 0o077,
    0,
    `settings.json is ${(mode & 0o777).toString(8)}`,
  );
});

test("E3.14: each account keeps the flow typical, with the permissions of the line, keyed by the roles", () => {
  const flows = typicals();
  assert.equal(flows.length, 2);
  for (const flow of flows) {
    assert.deepEqual(flow.permissions, {
      orch: { keel: "yes", arch: "read", git: "read", "live-host": "no" },
      builder: { keel: "yes", arch: "read", git: "write", "live-host": "no" },
      audit: { keel: "yes", arch: "write", git: "write", "live-host": "no" },
      judge: { keel: "yes", arch: "write", git: "write", "live-host": "yes" },
      observer: { keel: "yes", arch: "read", git: "read", "live-host": "no" },
      arch: { keel: "yes", arch: "write", git: "no", "live-host": "no" },
    });
    const roles = (flow.levels as Record<string, unknown>[])
      .filter((level) => level.handler !== null)
      .map((level) => level.name as string);
    assert.deepEqual(
      Object.keys(flow.permissions as object).sort(),
      roles.sort(),
    );
  }
});

test("E3.14: each account keeps the name of the flow in force, its things with their creds, its git setup and its manifold", () => {
  const all = settings();
  const inForce = all.filter((object) =>
    Object.entries(object).some(
      ([key, value]) => key !== "name" && value === "typical",
    ),
  );
  assert.equal(inForce.length, 2, "the name of the flow in force");

  const things = all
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
  assert.equal(things.length, 2, "the things");
  for (const list of things) {
    assert.deepEqual(list.map((thing) => thing.name).sort(), [
      "arch",
      "git",
      "keel",
      "live-host",
    ]);
    for (const thing of list) assert.equal(typeof thing.creds, "string");
  }

  const git = all.filter((object) => "remote" in object && "branch" in object);
  assert.equal(git.length, 2, "the remote and the branch of the git setup");

  const manifolds = all.filter(
    (object) => object.app === "keel" && "seams" in object,
  );
  assert.equal(manifolds.length, 2, "the manifold");
});
