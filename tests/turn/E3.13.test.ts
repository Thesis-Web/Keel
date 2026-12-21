// Turn test of E3.13: the type Level in app/records.ts, with the fields the
// line gives (a later line may add to them), and the seven levels Keel starts
// with, by the doors each is given; every other door is shut; handler is the
// name of the level itself, arch included, and null for owner. They are read
// in the flow typical of an account the script account makes, with KEEL_DATA
// in a scratch folder. That no code names a level but owner is read by the
// audit and the judge.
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

test("E3.13: the type Level has the fields the line gives", () => {
  assert.deepEqual(
    same(
      ["Level"],
      "Level",
      `{ name: string; handler: string | null; spinUp: string[]; spinUpOnlyWhenNoneAlive: boolean; spinDown: boolean; alive: boolean; nudge: string[]; flag: boolean; said: boolean; start: boolean; stop: boolean; sheetNew: boolean; sheet: "none" | "tick" | "read" | "edit"; sheetCommit: boolean; push: boolean; pin: boolean; pinBack: boolean; settings: boolean }`,
      true,
    ),
    [],
  );
});

// Every door shut; each level opens its own.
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
const seven: Record<string, Record<string, unknown>> = {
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

test("E3.13: Keel starts with the seven levels, each by its doors, every other door shut", () => {
  const flows = typicals();
  assert.equal(flows.length, 2);
  for (const flow of flows) {
    const levels = flow.levels as Record<string, unknown>[];
    assert.deepEqual(
      levels.map((level) => level.name).sort(),
      Object.keys(seven).sort(),
    );
    for (const level of levels) {
      for (const [door, value] of Object.entries(seven[level.name as string])) {
        const got = level[door];
        if (Array.isArray(value)) {
          assert.deepEqual(
            [...(got as string[])].sort(),
            [...value].sort(),
            `${level.name} ${door}`,
          );
        } else {
          assert.equal(got, value, `${level.name} ${door}`);
        }
      }
    }
  }
});
