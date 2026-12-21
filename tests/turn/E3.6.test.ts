// Turn test of E3.6: Keel makes no store for the hydration blocks, the
// expected output, the provenance or the context, which are in the Arch stack
// as Arch gives them: no type in app/, local/ or mcp/, and no field of a type
// there, is named for any of the four. What the workers read and write in
// Arch is shown by the judge live.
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

test("E3.6: no type and no field is named for the four", () => {
  const four = /hydration|expected|provenance|context/i;
  for (const file of codeFiles()) {
    const { types, fields } = names(file);
    assert.deepEqual(
      [...types, ...fields].filter((name) => four.test(name)),
      [],
      file,
    );
  }
});
