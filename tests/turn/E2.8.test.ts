// Turn test of E2.8: mcp/adapter.ts, which holds the MCP adapter, a thin layer
// over the API that gives a headless the calls of the API as tools. For now it
// holds one comment line that says what it holds. This test asks that it begin
// with that comment and hold no mark of work not done (A4); what the comment
// says, and that it is all the file holds for now, are read by the audit and
// the judge, since later lines fill the file.
import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { test } from "node:test";

const root = resolve(__dirname, "../../..");
const path = "mcp/adapter.ts";
const text = readFileSync(join(root, path), "utf8");

// A4: what Arch counts as a mark of work not done.
const marks =
  /TODO|FIXME|TBD|not implemented|NotImplemented|unimplemented!|todo!\(|\bstub(bed)?\b|placeholder (code|function|implementation|body|value)/i;

test("E2.8: mcp/adapter.ts is in git, not blank and no mark of work not done", () => {
  const listed = execFileSync("git", ["ls-files", "--", path], {
    cwd: root,
    encoding: "utf8",
  });
  assert.equal(listed.trim(), path);
  assert.notEqual(text.trim(), "");
  assert.doesNotMatch(text, marks);
});

test("E2.8: it begins with a comment line that says what it holds", () => {
  const first = text.split("\n").find((line) => line.trim() !== "") ?? "";
  assert.match(first, /^\s*(\/\/|\/\*)\s*\S/);
});

// By the judge's entry E2.8#1 and its mend E2.8#4 (WHOSE spec): "It leans on
// the API and the API never leans on it: no file under app/ imports a file of
// mcp/." Every file of app/ in git is read for what it imports: import and
// export from, import(), require() and the src of a script, and each relative
// path is resolved from its file.
test("E2.8: no file under app/ imports a file of mcp/", () => {
  const files = execFileSync("git", ["ls-files", "--", "app"], {
    cwd: root,
    encoding: "utf8",
  })
    .split("\n")
    .filter((one) => one !== "");
  assert.notEqual(files.length, 0);
  const imports =
    /\b(?:from|import|require)\s*\(?\s*["'`]([^"'`]+)["'`]|\bsrc\s*=\s*["']([^"']+)["']/g;
  for (const file of files) {
    const body = readFileSync(join(root, file), "utf8");
    for (const found of body.matchAll(imports)) {
      const name = found[1] ?? found[2];
      const at = name.startsWith(".")
        ? relative(root, resolve(root, dirname(file), name))
        : name.replace(/^\/+/, "");
      assert.ok(
        at !== "mcp" && !at.startsWith("mcp/"),
        `${file} imports a file of mcp/: ${name}`,
      );
    }
  }
});
