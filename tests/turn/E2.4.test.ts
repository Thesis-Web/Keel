// Turn test of E2.4: app/router.ts, which holds the router and the array, the
// runtime code that carries a flag or a nudge from one worker to another. It
// imports nothing from app/api.ts or app/server.ts, and it begins with a
// comment line that says what it holds; for now that line is all it holds,
// until E3.4 puts the array in its place. What the comment says is read by
// the audit and the judge; this test asks that it be there and not be a mark
// of work not done (A4).
import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";
import * as ts from "typescript";

const root = resolve(__dirname, "../../..");
const path = "app/router.ts";
const text = readFileSync(join(root, path), "utf8");

// A4: what Arch counts as a mark of work not done.
const marks =
  /TODO|FIXME|TBD|not implemented|NotImplemented|unimplemented!|todo!\(|\bstub(bed)?\b|placeholder (code|function|implementation|body|value)/i;

test("E2.4: app/router.ts is in git, not blank and no mark of work not done", () => {
  const listed = execFileSync("git", ["ls-files", "--", path], {
    cwd: root,
    encoding: "utf8",
  });
  assert.equal(listed.trim(), path);
  assert.notEqual(text.trim(), "");
  assert.doesNotMatch(text, marks);
});

test("E2.4: it begins with a comment line that says what it holds", () => {
  const first = text.split("\n").find((line) => line.trim() !== "") ?? "";
  assert.match(first, /^\s*(\/\/|\/\*)\s*\S/);
});

test("E2.4: it imports nothing from app/api.ts or app/server.ts", () => {
  const file = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
  const modules: string[] = [];
  const visit = (node: ts.Node): void => {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      modules.push(node.moduleSpecifier.text);
    }
    if (
      ts.isCallExpression(node) &&
      node.arguments.length > 0 &&
      ts.isStringLiteralLike(node.arguments[0]) &&
      (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
        (ts.isIdentifier(node.expression) &&
          node.expression.text === `require`))
    ) {
      modules.push(node.arguments[0].text);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  const banned = ["api", "server"].flatMap((name) =>
    [``, `.js`, `.ts`].map((end) => `./${name}${end}`),
  );
  assert.deepEqual(
    modules.filter((name) => banned.includes(name)),
    [],
  );
});
