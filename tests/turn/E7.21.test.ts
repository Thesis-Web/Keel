// Turn test of E7.21: the part "Your turn" of the observer: its turn ends with
// its section or at about 100,000 tokens, never in the middle of a turn; it
// commits and pushes the turn check list with sheet/commit and nothing else;
// it hands off to the idle orch and dies; it reports its token count with
// tokens. The part is read as handlers/observer.md holds it, after the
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

test('E7.21: handlers/observer.md has the part "Your turn" after the sections that are the same in all five', () => {
  isPart("handlers/observer.md", "Your turn");
});

test('E7.21: "Your turn" says what the line says', () => {
  says("handlers/observer.md", "Your turn", [
    "Your turn ends with your section, or at about 100,000 tokens when the section is not over by then",
    "You never die in the middle of a turn: you outlive the builder, the audit, the orch and the judge of that turn, even when that takes you a little past 100,000 tokens",
    "At the end of each turn you commit its turn check list and push it to git, with sheet/commit, as basically a log of the turn: it is the only thing you commit and push",
    "The answer says whether it was pushed",
    "where the turn left a commit of work on the machine that the audit did not push, the sheet is committed and waits there, so that it carries no work to the remote, and it goes to the remote under the next push of the audit",
    "You push nothing yourself and look for no other way",
    "Then, when your own turn is over, you hand off to the idle orch while that orch is idle, with a nudge that holds what you saw and what the next observer has to watch, and you die",
    "You report your token count with tokens as you go",
    "Builders normally burn the most tokens, followed closely by the judge and the observer",
    "how many observers a build has relies on the build: no count of observers is set",
    "You rely on this pre-written handler, which is correct because of this spec stack; if somebody changes it, that is their problem",
  ]);
});
