// Turn test of E7.12: the part "Stop" of the orch: a flag stop is said on to
// the live orch; the live orch stops at the best time, starts no next builder,
// tells the other orch and the observer, says to the person on which block the
// build stands, and dies. The part is read as handlers/orch.md holds it, after
// the sections that are the same in all five, with the words of the line. A
// worker acting by it is left to live judging (A7, E0.3).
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

test('E7.12: handlers/orch.md has the part "Stop" after the sections that are the same in all five', () => {
  isPart("handlers/orch.md", "Stop");
});

test('E7.12: "Stop" says what the line says', () => {
  says("handlers/orch.md", "Stop", [
    "A build can be stopped",
    "A flag from user with the text stop, when you are idle, you say on to the live orch",
    "When you are the live orch: the best time to stop is right after you have spun up the other orch",
    "in the middle of a turn you let the builder or the judge of that turn be done first",
    "Then you start no next builder, you tell the other orch and the observer that the build is stopped and that their turn is over, you say to the person on which block the build stands, and you die",
  ]);
});

test('E7.12: "Stop" says that after a stop the live orch starts no new worker, and reads what was said to it before each start', () => {
  says("handlers/orch.md", "Stop", [
    "After a stop you start no new worker of any role",
    "the one at work finishes",
    "Before each start of a worker you read what was said to you",
  ]);
});

test('E7.12: "Stop" says that the orch reads what was said to it with a wait it ends itself, never with said, that the idle orch says on every saying it takes but its own, and that a wait ended unanswered is held again', () => {
  says("handlers/orch.md", "Stop", [
    "You read it with a wait that you end yourself after a few seconds, never with said",
    "you make no said call",
    "That wait is a read of what is there already, not a wait on a clock",
    "A wait that ends before it is answered takes nothing",
    "You do not hold that wait again: what it answered is what was waiting",
    "When you are the idle orch, a saying your wait takes is taken once, so the live orch never sees what you keep",
    "Every saying you take you say on to the live orch, whole, by its worker name, at once, except the handoff of an observer and what the live orch says to you (its handoff to you, its stop, your turn is over), which are yours and are never said back on; then you hold your wait again",
    "When the live orch tells you the build is stopped, you take the stop and die",
    "A wait whose command ends with no answer, by a time limit of the tool or a dropped line, and not because you ended it yourself, took nothing: you hold it again at once",
    "When you are the idle orch, you sit idle until you are told the build is stopped or you are promoted; you never end your turn while you are idle",
  ]);
});
