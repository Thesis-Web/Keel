// Turn test of E3.4: the type Saying in app/records.ts, as the line gives it,
// and the array in app/router.ts: one Map from the name of an account to two
// lists of sayings, in memory only (the router takes in no module of the file
// system). That n counts up from 1 under each account, and what the two lists
// hold as sayings pass, are shown by the routes that carry them (section 4).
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

test("E3.4: the type Saying is the one the line gives", () => {
  assert.deepEqual(
    same(
      ["Saying"],
      "Saying",
      `{ n: number; kind: "flag" | "nudge"; from: string; to: string; text: string; at: string }`,
    ),
    [],
  );
});

test("E3.4: app/router.ts holds one Map, from the name of an account to two lists of sayings", () => {
  const file = join(root, "app/router.ts");
  const program = ts.createProgram([file], {
    strict: true,
    noEmit: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    types: [],
    skipLibCheck: true,
  });
  const checker = program.getTypeChecker();
  const router = program.getSourceFile(file);
  assert.ok(router, "app/router.ts is not there");
  const maps: string[] = [];
  const visit = (node: ts.Node): void => {
    if (
      ts.isNewExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === "Map"
    ) {
      maps.push(
        checker.typeToString(
          checker.getTypeAtLocation(node),
          undefined,
          ts.TypeFormatFlags.NoTruncation,
        ),
      );
    }
    ts.forEachChild(node, visit);
  };
  visit(router);
  assert.equal(maps.length, 1, `app/router.ts makes ${maps.length} Maps`);
  assert.match(
    maps[0],
    /^Map<string, \{ \w+: Saying\[\]; \w+: Saying\[\]; \}>$/,
  );
});

test("E3.4: the array is memory only: the router takes in no module of the file system", () => {
  const text = ts.sys.readFile(join(root, "app/router.ts")) ?? "";
  const { importedFiles } = ts.preProcessFile(text, true, true);
  assert.deepEqual(
    importedFiles
      .map(({ fileName }) => fileName)
      .filter((name) => /^(node:)?fs(\/promises)?$/.test(name)),
    [],
  );
});
