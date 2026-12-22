// Turn test of E7.13: the part "The person" of the orch: the person acts only
// at the start or when a problem goes to the person; a segment that cannot be
// passed is said so; the usage limit freezes the build and nobody restarts it
// by itself. The part is read as handlers/orch.md holds it, after the sections
// that are the same in all five, with the words of the line. A worker acting
// by it is left to live judging (A7, E0.3).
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

test('E7.13: handlers/orch.md has the part "The person" after the sections that are the same in all five', () => {
  isPart("handlers/orch.md", "The person");
});

test('E7.13: "The person" says what the line says', () => {
  says("handlers/orch.md", "The person", [
    "The person acts only at the start, or when the observer or the orch goes to the person with a problem",
    "When a segment cannot be passed, you say so to the person: there is a problem, we cannot pass this segment, with the spec line and what was tried",
    "You ask the person nothing else",
    // The mend E7.13#3 of the judge's entry E7.9#2 (WHOSE spec).
    "Then you make no handoff and spin up no next builder: you stop the build as the part Stop says, with that saying as your saying to the person, so you tell the other orch and the observer that the build is stopped and that their turn is over, and you die",
    "When the usage limit of the model is hit in the middle of a turn, the build freezes, and when one model is used for everything, everybody dies",
    "Arch and git do not lose it, so the build is not lost: it waits for the limit to come back",
    "Nobody restarts it by itself",
  ]);
});
