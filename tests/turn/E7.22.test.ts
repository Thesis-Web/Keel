// Turn test of E7.22: the part "When orchs die" of the observer: it notifies
// the orch of a death not planned, the other orch when the live orch dies
// before promoting its twin, and when no orch is alive it spins up an orch,
// the only worker it can start; it spins a worker down only while all orchs
// are dead. The part is read as handlers/observer.md holds it, after the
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

test('E7.22: handlers/observer.md has the part "When orchs die" after the sections that are the same in all five', () => {
  isPart("handlers/observer.md", "When orchs die");
});

test('E7.22: "When orchs die" says what the line says', () => {
  says("handlers/observer.md", "When orchs die", [
    "When somebody dies a death that was not planned, you see it and notify the orch, and the orch spins up whoever died",
    "When the live orch dies before it promoted its twin, you notify the other orch, which is alive to keep the build going: it takes the turn over and spins up another orch",
    "When no orch is alive, you keep the build going: you spin up an orch with the handler of the orch and hydrate it enough to know what block the build is on, and that orch handles the next block",
    "it has the creds of the build in the copy of its handler",
    "That is the only time you start a worker, and an orch is the only worker you can start: Keel refuses any other",
    "While all orchs are dead you can also spin down a worker that hung or did not die, with worker/kill",
    "while an orch is alive you cannot spin down anyone, and Keel refuses it",
  ]);
});
