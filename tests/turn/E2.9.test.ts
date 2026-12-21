// Turn test of E2.9: the base handlers in handlers/, one document for each
// role, orch.md, builder.md, audit.md, judge.md and observer.md; the two orchs
// run on the one orch.md; for now each document holds one heading, the name
// of its role. This test asks that each begin with that heading; that it is
// all the document holds for now is read by the audit and the judge, since
// later lines write the handlers.
import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";

const root = resolve(__dirname, "../../..");
const roles = ["orch", "builder", "audit", "judge", "observer"];

test("E2.9: handlers/ holds one document for each role, in git", () => {
  for (const role of roles) {
    const path = `handlers/${role}.md`;
    const listed = execFileSync("git", ["ls-files", "--", path], {
      cwd: root,
      encoding: "utf8",
    });
    assert.equal(listed.trim(), path, `${path} is not in git`);
  }
});

test("E2.9: the two orchs run on the one orch.md", () => {
  const orchs = readdirSync(join(root, "handlers")).filter((name) =>
    /^orch.*\.md$/i.test(name),
  );
  assert.deepEqual(orchs, ["orch.md"]);
});

test("E2.9: each document begins with one heading, the name of its role", () => {
  for (const role of roles) {
    const path = `handlers/${role}.md`;
    const first = readFileSync(join(root, path), "utf8")
      .split("\n")
      .find((line) => line.trim() !== "");
    const heading = /^#+\s+(.+?)\s*#*\s*$/.exec(first ?? "");
    assert.ok(heading, `${path} does not begin with a heading`);
    assert.equal(heading[1].toLowerCase(), role, `${path}: ${first}`);
  }
});
