// Turn test of E3.11: the type LocalSettings in app/records.ts, one field for
// each of the nine settings the part of Keel on the machine of the user takes
// from its environment; the names of its fields are not fixed. What the part
// does with each setting is shown by section 5, live.
import { strict as assert } from "node:assert";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { test } from "node:test";
import * as ts from "typescript";

const root = resolve(__dirname, "../../..");

test("E3.11: LocalSettings has one field for each of the nine settings", () => {
  const folder = mkdtempSync(join(tmpdir(), "keel-shape-"));
  try {
    const records = relative(folder, join(root, "app/records.js"));
    const spec = JSON.stringify(
      records.startsWith(".") ? records : `./${records}`,
    );
    const file = join(folder, "shape.ts");
    writeFileSync(
      file,
      `import type { LocalSettings } from ${spec};\nexport type Nine = LocalSettings;\n`,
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
    const errors = ts
      .getPreEmitDiagnostics(program)
      .map((one) => ts.flattenDiagnosticMessageText(one.messageText, " "));
    assert.deepEqual(errors, []);
    const checker = program.getTypeChecker();
    let fields = -1;
    program.getSourceFile(file)?.forEachChild((node) => {
      if (ts.isTypeAliasDeclaration(node) && node.name.text === "Nine") {
        fields = checker.getPropertiesOfType(
          checker.getTypeAtLocation(node.name),
        ).length;
      }
    });
    assert.equal(fields, 9);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
