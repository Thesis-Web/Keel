// Turn test of E3.1: app/records.ts holds the shapes of what crosses the API,
// as TypeScript types, and no code that runs: it imports nothing. app/,
// local/ and mcp/ take their shapes from it: no other file there declares a
// shape of the same name. That the data of Keel is of its three things only
// is read by the audit and the judge.
import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";
import * as ts from "typescript";

const root = resolve(__dirname, "../../..");
const path = "app/records.ts";

function source(file: string): ts.SourceFile {
  const text = readFileSync(join(root, file), "utf8");
  return ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
}

// The names of the types and interfaces a file declares.
function declared(file: string): string[] {
  const found: string[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node)) {
      found.push(node.name.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(source(file));
  return found;
}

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

test("E3.1: app/records.ts is in git", () => {
  const listed = execFileSync("git", ["ls-files", "--", path], {
    cwd: root,
    encoding: "utf8",
  });
  assert.equal(listed.trim(), path);
});

test("E3.1: it holds types and no code that runs, and imports nothing", () => {
  const file = source(path);
  assert.ok(file.statements.length > 0, `${path} holds no shape`);
  for (const statement of file.statements) {
    assert.ok(
      ts.isTypeAliasDeclaration(statement) ||
        ts.isInterfaceDeclaration(statement),
      `${path} holds more than types: ${statement.getText().slice(0, 60)}`,
    );
  }
});

test("E3.1: app/, local/ and mcp/ take their shapes from it", () => {
  const shapes = new Set(declared(path));
  for (const file of codeFiles().filter((one) => one !== path)) {
    assert.deepEqual(
      declared(file).filter((name) => shapes.has(name)),
      [],
      `${file} declares a shape of ${path}`,
    );
  }
});
