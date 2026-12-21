// Turn test of E1.9: on this build the base process holds. What of it is in
// the repo is the runner of git: it makes the release at the push with
// deploy/ship.sh release, and it pushes no work and moves no pin; the pin is
// the judge's, the pin back the judge's and the orch's. The roles themselves
// are judged live, at the push (E0.3).
import { strict as assert } from "node:assert";
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";

const root = resolve(__dirname, "../../..");
const folder = join(root, ".github", "workflows");

const workflows = (): Record<string, string> =>
  Object.fromEntries(
    readdirSync(folder).map((name) => [
      name,
      readFileSync(join(folder, name), "utf8"),
    ]),
  );

test("E1.9: the git makes the release at the push, by its runner, with deploy/ship.sh release", () => {
  const ci = workflows()["ci.yml"];
  assert.ok(ci, "the runner of git is .github/workflows/ci.yml");
  assert.match(ci, /^on:\n {2}push:\n {4}branches: \[main\]\n/m);
  assert.match(ci, /(^|[\s;&|(])deploy\/ship\.sh release($|[\s;&|)])/m);
});

test("E1.9: the runner moves no pin: the pin and the pin back are the judge's and the orch's", () => {
  for (const [name, text] of Object.entries(workflows())) {
    assert.doesNotMatch(text, /ship\.sh"?\s+pin\b/, name);
    assert.doesNotMatch(text, /pin-back\.sh/, name);
  }
});

test("E1.9: the runner pushes no work: what it pushes is the note under refs/notes/ci", () => {
  for (const [name, text] of Object.entries(workflows())) {
    const pushes = text
      .split("\n")
      .filter((line) => /\bgit\b.*\bpush\b/.test(line));
    for (const line of pushes) {
      assert.match(
        line,
        /\bpush\b.* origin refs\/notes\/ci$/,
        `${name}: ${line}`,
      );
    }
  }
});
