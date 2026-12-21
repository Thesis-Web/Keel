// Turn test of E3.12: a handoff is a text and no file, carried as a Saying or
// as a hydration: no type in app/, local/ or mcp/, and no field of a type
// there, is named for a handoff. That the web app keeps no handoff once the
// build is over is shown by the routes that carry sayings (section 4).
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

test("E3.12: no type and no field is named for a handoff", () => {
  for (const file of codeFiles()) {
    const { types, fields } = names(file);
    assert.deepEqual(
      [...types, ...fields].filter((name) => /hand-?off/i.test(name)),
      [],
      file,
    );
  }
});

test("E3.12: the type Saying, which carries a handoff, is in app/records.ts", () => {
  assert.ok(names("app/records.ts").types.includes("Saying"));
});
