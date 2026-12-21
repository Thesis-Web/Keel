// Turn test of E3.9: the one kind of file Keel writes in the repo of a build
// is the turn check list sheet of a turn (the type Sheet), and Keel names none
// of the files of a build: no type in app/, local/ or mcp/, and no field of a
// type there, is named for the outcome of a turn or the files of a build. What
// a turn writes in the repo of a build is shown by the part of section 5,
// live.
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

test("E3.9: app/records.ts declares the sheet, the one kind of file Keel writes in the repo of a build", () => {
  assert.ok(names("app/records.ts").types.includes("Sheet"));
});

test("E3.9: no type and no field is named for the outcome or the files of a build", () => {
  const build = /outcome|artifact|^files?$/i;
  for (const file of codeFiles()) {
    const { types, fields } = names(file);
    assert.deepEqual(
      [...types, ...fields].filter((name) => build.test(name)),
      [],
      file,
    );
  }
});
