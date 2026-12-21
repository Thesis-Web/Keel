// Turn test of E3.16: the type Manifold in app/records.ts, as the line gives
// it, and the manifold each account keeps in its settings from the moment the
// script account makes it (KEEL_DATA in a scratch folder): the six seams, the
// git plugged into arch and the others own. That the handlers seam and the
// build seam stay own when a user turns the seams, and that no door reads the
// manifold, are shown by the routes of the settings (section 6).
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

test("E3.16: the type Manifold is the one the line gives", () => {
  assert.deepEqual(
    same(
      ["Manifold"],
      "Manifold",
      `{ app: "keel"; seams: Record<string, { use: "own" | "plugged"; app: string | null }> }`,
    ),
    [],
  );
});

test("E3.16: each account keeps its manifold, six seams, the git plugged into arch", () => {
  const manifolds = settings().filter(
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
});
