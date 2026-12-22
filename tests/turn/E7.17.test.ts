// Turn test of E7.17: the part "Until the judge is done" of the audit: it
// makes sure the judge finishes its job, stays alive until the judge has
// closed, says to the orch that the turn is judged with the verdict word, and
// writes no verdict. The part is read as handlers/audit.md holds it, after the
// sections that are the same in all five, with the words of the line. A worker
// acting by it is left to live judging (A7, E0.3).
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

test('E7.17: handlers/audit.md has the part "Until the judge is done" after the sections that are the same in all five', () => {
  isPart("handlers/audit.md", "Until the judge is done");
});

test('E7.17: "Until the judge is done" says what the line says', () => {
  says("handlers/audit.md", "Until the judge is done", [
    "You finish by making sure the judge finishes its job",
    "that the git accepted the push, that the judge read the CI and CD reports, pushed the pin and ran the pushed build live, and that every line of the block holds a verdict given in this turn",
    "When the observer has nudged you about something that is the job of the judge, you nudge the judge, not very often; the judge does not need to talk back",
    "You stay alive until the judge has closed",
    "Then you tick your last task, say to the orch that the turn is judged, with the verdict word, and you close",
    "Your job ends at the git, and at writing provenance if you need to: you write no verdict",
  ]);
});
