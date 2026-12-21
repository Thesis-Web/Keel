// Turn test of E2.11: log/gap-and-contra-diff.md, the gap and contra-diff log
// of this build, committed to git. What a builder writes in it is read by the
// audit and the judge; a build log is not kept on this build (when one is, it
// is log/build.md).
import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { test } from "node:test";

const root = resolve(__dirname, "../../..");
const path = "log/gap-and-contra-diff.md";

test("E2.11: log/gap-and-contra-diff.md is in git", () => {
  const listed = execFileSync("git", ["ls-files", "--", path], {
    cwd: root,
    encoding: "utf8",
  });
  assert.equal(listed.trim(), path);
});
