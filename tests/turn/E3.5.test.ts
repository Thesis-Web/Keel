// Turn test of E3.5: Keel holds no record of where a build stands: no type in
// app/, local/ or mcp/ for a stack line, a pin, a verdict or a provenance
// entry, and no field of app/records.ts for them; of a block Keel holds only
// its name, on the turn check list (the field block of Sheet) and, as the IDs
// the orch gave, on the worker (what). That nothing reads that name to find
// where the build stands is read by the audit and shown by the judge live.
import { strict as assert } from "node:assert";
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";
import * as ts from "typescript";

const root = resolve(__dirname, "../../..");

// The TypeScript files under app/, local/ and mcp/.
function codeFiles(): string[] {
  const found: string[] = [];
  const walk = (folder: string): void => {
    for (const entry of readdirSync(join(root, folder), {
      withFileTypes: true,
    })) {
      const file = `${folder}/${entry.name}`;
      if (entry.isDirectory()) walk(file);
      else if (entry.name.endsWith(".ts")) found.push(file);
    }
  };
  for (const folder of ["app", "local", "mcp"]) walk(folder);
  return found;
}

// The names of the types a file declares, and of the fields of its types.
function names(file: string): { types: string[]; fields: string[] } {
  const text = readFileSync(join(root, file), "utf8");
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const types: string[] = [];
  const fields: string[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node)) {
      types.push(node.name.text);
    }
    if (ts.isPropertySignature(node) && !ts.isComputedPropertyName(node.name)) {
      fields.push(node.name.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return { types, fields };
}

test("E3.5: no type for a stack line, a pin, a verdict or a provenance entry", () => {
  for (const file of codeFiles()) {
    assert.deepEqual(
      names(file).types.filter((name) =>
        /verdict|provenance|^pins?$|^(stack|spec)?lines?$/i.test(name),
      ),
      [],
      file,
    );
  }
});

test("E3.5: no field of app/records.ts holds a verdict or a provenance entry", () => {
  assert.deepEqual(
    names("app/records.ts").fields.filter((name) =>
      /verdict|provenance/i.test(name),
    ),
    [],
  );
});

test("E3.5: of a block, app/records.ts holds only its name, on the sheet", () => {
  assert.deepEqual(
    names("app/records.ts").fields.filter((name) => /block/i.test(name)),
    ["block"],
  );
});
