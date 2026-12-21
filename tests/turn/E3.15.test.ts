// Turn test of E3.15: the type Sheet in app/records.ts, as the line gives it,
// and the tasks the first flow starts with, in the flow typical of an account
// the script account makes (KEEL_DATA in a scratch folder); the letter case
// of a task is not fixed. A new sheet for each turn, its ticks, and the sheets
// held in memory until they are committed, are shown by the routes of the
// sheet (sections 4 and 6).
import { strict as assert } from "node:assert";
import { spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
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

test("E3.15: the type Sheet is the one the line gives", () => {
  assert.deepEqual(
    same(
      ["Sheet"],
      "Sheet",
      `{ turn: number; block: string; tasks: { role: string; task: string; ticked: string | null; by: string | null }[] }`,
    ),
    [],
  );
});

test("E3.15: the first flow starts with the tasks of the line", () => {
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
  const flows = typicals();
  assert.equal(flows.length, 2);
  for (const flow of flows) {
    assert.deepEqual(
      (flow.tasks as { role: string; task: string }[]).map(({ role, task }) => [
        role,
        task.toLowerCase(),
      ]),
      tasks.map(([role, task]) => [role, task.toLowerCase()]),
    );
  }
});
