// Turn test of E3.7: the five words of the verdict, regression, progression,
// correct, superseded and wrong, and the table from them to the four words of
// Arch, are wording for the handler of the judge, in no code: no text of the
// code of app/, local/ or mcp/ is one of the five, and the three that are
// words of the verdict only are nowhere in those files.
import { strict as assert } from "node:assert";
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";
import * as ts from "typescript";

const root = resolve(__dirname, "../../..");
const five = ["regression", "progression", "correct", "superseded", "wrong"];

// The files of the code under app/, local/ and mcp/: TypeScript and HTML.
function codeFiles(): string[] {
  const found: string[] = [];
  const walk = (folder: string): void => {
    for (const entry of readdirSync(join(root, folder), {
      withFileTypes: true,
    })) {
      const file = `${folder}/${entry.name}`;
      if (entry.isDirectory()) walk(file);
      else if (/\.(ts|html)$/.test(entry.name)) found.push(file);
    }
  };
  for (const folder of ["app", "local", "mcp"]) walk(folder);
  return found;
}

test("E3.7: regression, progression and superseded are in no file of the code", () => {
  for (const file of codeFiles()) {
    assert.doesNotMatch(
      readFileSync(join(root, file), "utf8"),
      /\b(regression|progression|superseded)\b/i,
      file,
    );
  }
});

test("E3.7: no text of the code is one of the five words", () => {
  for (const file of codeFiles().filter((one) => one.endsWith(".ts"))) {
    const text = readFileSync(join(root, file), "utf8");
    const source = ts.createSourceFile(
      file,
      text,
      ts.ScriptTarget.Latest,
      true,
    );
    const visit = (node: ts.Node): void => {
      if (ts.isStringLiteralLike(node)) {
        assert.ok(
          !five.includes(node.text.trim().toLowerCase()),
          `${file}: "${node.text}"`,
        );
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
});
