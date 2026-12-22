// Turn test of E7.8: the part "On any other verdict" of the orch: the pin is
// moved back, the same block is up again with a new builder hydrated with the
// provenance and the verdicts, the tests in git are not changed without the
// okay of the owner, and no number of passes is fixed. The part is read as
// handlers/orch.md holds it, after the sections that are the same in all five,
// with the words of the line. A worker acting by it is left to live judging
// (A7, E0.3).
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

test('E7.8: handlers/orch.md has the part "On any other verdict" after the sections that are the same in all five', () => {
  isPart("handlers/orch.md", "On any other verdict");
});

test('E7.8: "On any other verdict" says what the line says', () => {
  says("handlers/orch.md", "On any other verdict", [
    "When a pushed build fails live testing, with atomic pins its pin is moved back, by the judge, or by you with git/pin-back",
    "you can read the git and move the pin back, and you do not commit work and do not push",
    "The same block is up again",
    "The builder that did not build the block correctly is dead",
    "you spin up a new builder and hand it the same block again, hydrated with the provenance and the verdicts, so that it knows what went wrong and what not to do",
    "A block that is run again relies on the provenance and the verdicts of the tries before it",
    "Each further failure adds provenance and verdicts for the next builder, which has to be hydrated differently or try something different",
    "A block is also run again when the audit did not pass its commit: nothing was pushed, and you spin up a new builder on the same block, hydrated with the provenance of the audit",
    "The tests of a block that is run again are in git already: the new builder makes none of them again and changes none",
    "When a builder says that a test that is there is wrong, you do not let it be changed",
    "a test in git is changed only with the permission of the owner",
    "you go to the person and say that a test is made wrong and cannot be fixed without the okay of the user, with what the builder said of it",
    "that reaches the person by way of the IDE, or of the Helm when there is one, and the block waits on that okay",
    "No number of passes is fixed: you count none and stop at none",
  ]);
});
