// Turn test of E3.3: the type Worker in app/records.ts, as the line gives it;
// role is a string. That no code holds a list of roles is read by the audit
// and the judge; what a worker is, live, is shown by the sections that start
// one.
import { strict as assert } from "node:assert";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { test } from "node:test";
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

test("E3.3: the type Worker is the one the line gives", () => {
  assert.deepEqual(
    same(
      ["Worker"],
      "Worker",
      `{ worker: string; role: string; handler: string; by: string; started: string; tokens: number | null; where: string; what: string }`,
    ),
    [],
  );
});
