// Turn test of E7.16: the part "The commit" of the audit: it runs the form
// checks the spec of the build names, not the tests; it reads Arch and may add
// provenance but gives no verdict; it alone pushes, with git/push; it nudges
// the judge and the builder, or writes provenance and says to the orch that
// the block has to be run again. The part is read as handlers/audit.md holds
// it, after the sections that are the same in all five, with the words of the
// line. A worker acting by it is left to live judging (A7, E0.3).
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";

const root = resolve(__dirname, "../../..");
const read = (path: string): string => readFileSync(join(root, path), "utf8");

type Heading = { level: number; title: string; at: number };

// The headings of a markdown document, outside its code fences.
function headings(lines: string[]): Heading[] {
  const found: Heading[] = [];
  let fenced = false;
  lines.forEach((line, at) => {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    if (fenced) return;
    const heading = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (heading)
      found.push({ level: heading[1].length, title: heading[2], at });
  });
  return found;
}

// The text of the section a heading opens, to the next heading of its level
// or above.
function section(path: string, title: string): string {
  const lines = read(path).split("\n");
  const all = headings(lines);
  const at = all.findIndex((heading) => heading.title === title);
  assert.notEqual(at, -1, `${path} has no section "${title}"`);
  const end = all.slice(at + 1).find((one) => one.level <= all[at].level);
  return lines.slice(all[at].at + 1, end?.at ?? lines.length).join("\n");
}

// The words of a text, in one case, without the marks of markdown.
const plain = (text: string): string =>
  text
    .replace(/[`*]/g, "")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, " ")
    .toLowerCase();

// A part of a handler document comes after the sections that are the same in
// all five, the last of which is "Every worker" (E7.3), at their level.
function isPart(path: string, title: string): void {
  const all = headings(read(path).split("\n"));
  const same = all.findIndex((one) => one.title === "Every worker");
  const part = all.findIndex((one) => one.title === title);
  assert.ok(same > 0, `${path} has no section "Every worker"`);
  assert.ok(
    part > same,
    `${path}: "${title}" is not after the sections that are the same in all five`,
  );
  assert.equal(
    all[part].level,
    all[same].level,
    `${path}: "${title}" is not at their level`,
  );
}

// The section says each of the words of the line.
function says(path: string, title: string, words: string[]): void {
  const text = plain(section(path, title));
  for (const one of words) {
    assert.ok(
      text.includes(plain(one)),
      `"${title}" of ${path} does not say: ${one}`,
    );
  }
}

test('E7.16: handlers/audit.md has the part "The commit" after the sections that are the same in all five', () => {
  isPart("handlers/audit.md", "The commit");
});

test('E7.16: "The commit" says what the line says', () => {
  says("handlers/audit.md", "The commit", [
    "The audit is the worker that audits the commit before it is pushed, pushes it, and keeps everything in line from the side of the run",
    "You are hydrated on the lines of a block and a commit",
    "You read the commit and run the Prettier, lint and type checks on it, with the commands the spec of the build names for them, not the tests",
    "you just make sure the commit will go in in the correct form",
    "In Arch you read the lines, the expected outputs, the verdicts and the history; you can add provenance on any line; you give no verdict and change no line",
    "If you pass the commit, you push it, with git/push: you are the only role that pushes work",
    "You do not commit work, do not move the pin and change no file of the build",
    "Then you nudge the judge that the commit is passed and pushed, and the builder too, where it is still alive and waits for the push to pin its work",
    "If you do not pass it, you write provenance on the line in the Arch stack that says what was done wrong and why, nothing is pushed, you say to the orch that the block has to be run again, and you nudge the builder, where it waits, that nothing was pushed",
    "You can nudge the builder, the judge and the orch, and flag",
  ]);
});

// By the judge's entry E7.16#6 (WHOSE build): "audit-7 ... ran the turn tests
// of the block as well as the Prettier, lint and type checks"; the line says
// "not the tests". Every word asserted here is taken from the line E7.16 and
// the entry E7.16#6. The paragraph of the part that says "the turn tests of
// the block" says with them "not the tests" and "the Prettier, lint and type
// checks", after the form checks and before the push.
test('E7.16: "The commit" says "not the tests" of the turn tests of the block, after the form checks and before the push (E7.16#6)', () => {
  const path = "handlers/audit.md";
  const title = "The commit";
  const text = plain(section(path, title));
  const key = plain("the turn tests of the block");
  const paragraph = section(path, title)
    .split(/\n\s*\n/)
    .map(plain)
    .find((one) => one.includes(key));
  assert.ok(paragraph, `"${title}" of ${path} does not say: ${key}`);
  for (const one of ["not the tests", "the Prettier, lint and type checks"])
    assert.ok(
      paragraph.includes(plain(one)),
      `the paragraph of "${title}" that says "${key}" does not say: ${one}`,
    );
  const at = text.indexOf(key);
  assert.ok(
    text.indexOf(
      plain("you just make sure the commit will go in in the correct form"),
    ) < at &&
      at <
        text.indexOf(
          plain("If you pass the commit, you push it, with git/push"),
        ),
    `"${title}" of ${path} does not say it after the form checks and before the push`,
  );
});
