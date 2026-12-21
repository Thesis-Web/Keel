// Turn test of E2.8: mcp/adapter.ts, which holds the MCP adapter, a thin layer
// over the API that gives a headless the calls of the API as tools. For now it
// holds one comment line that says what it holds. This test asks that it begin
// with that comment and hold no mark of work not done (A4); what the comment
// says, and that it is all the file holds for now, are read by the audit and
// the judge, since later lines fill the file.
import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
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
