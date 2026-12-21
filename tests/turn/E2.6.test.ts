// Turn test of E2.6: local/main.ts, which holds the start of the part of Keel
// on the machine of the user, which reaches the web app through the API. For
// now it holds one comment line that says what it holds. This test asks that
// it begin with that comment and hold no mark of work not done (A4); what the
// comment says, and that it is all the file holds for now, are read by the
// audit and the judge, since later lines fill the file.
import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";

const root = resolve(__dirname, "../../..");
const path = "local/main.ts";
const text = readFileSync(join(root, path), "utf8");

// A4: what Arch counts as a mark of work not done.
const marks =
  /TODO|FIXME|TBD|not implemented|NotImplemented|unimplemented!|todo!\(|\bstub(bed)?\b|placeholder (code|function|implementation|body|value)/i;

test("E2.6: local/main.ts is in git, not blank and no mark of work not done", () => {
  const listed = execFileSync("git", ["ls-files", "--", path], {
    cwd: root,
    encoding: "utf8",
  });
  assert.equal(listed.trim(), path);
  assert.notEqual(text.trim(), "");
  assert.doesNotMatch(text, marks);
});

test("E2.6: it begins with a comment line that says what it holds", () => {
  const first = text.split("\n").find((line) => line.trim() !== "") ?? "";
  assert.match(first, /^\s*(\/\/|\/\*)\s*\S/);
});
