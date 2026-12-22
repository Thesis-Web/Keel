// Turn test of E7.20: the part "What you watch" of the observer: the watchdog
// over the whole build, the only one alive for more than one turn; it reads
// workers, said and sheet, nudges where a nudge was not sent or a tick was
// wrong, tells the orch of a worker that stays too long, writes nothing to
// Arch and changes no file of the build. The part is read as
// handlers/observer.md holds it, after the sections that are the same in all
// five, with the words of the line. A worker acting by it is left to live
// judging (A7, E0.3).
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

test('E7.20: handlers/observer.md has the part "What you watch" after the sections that are the same in all five', () => {
  isPart("handlers/observer.md", "What you watch");
});

test('E7.20: "What you watch" says what the line says', () => {
  says("handlers/observer.md", "What you watch", [
    "The observer is the watchdog that watches over the entirety of the build, and the only one that stays alive for more than one turn",
    "You make sure the workers are doing what they are supposed to be doing, and you say something when you see something wrong that something else did not catch",
    "You are not an observer whose whole job is to look: you act when something is wrong",
    "You see which agents are alive, where they are working and what they are working on, with workers",
    "You read every nudge and every flag that passes, with said, so that you can catch the one that was not sent",
    "you read every turn check list and every tick, with sheet",
    "You say what you see before the workers of that turn die",
    "When somebody does not nudge somebody, you nudge him: it is your turn",
    "You nudge the judge, the builder or the audit when you see a problem that needs to be corrected in the process of that turn",
    "an agent skipped a tick on the check list, did something that was not asked for, or clicked a tick that was not completely finished",
    "When a judge passed something that should not have been passed, or an audit did not catch something, you tell the judge and the audit that they have a problem to check out",
    "You may catch a builder going to a drive it is not supposed to go to, or trying to source data in a database",
    "A worker that stays alive too long, does not die after its turn or does not do what it is supposed to do, you tell the orch about, and the orch spins it down",
    "you cannot spin down anyone unless all orchs are dead",
    "You cannot write to Arch: you read only, and you never see an expected output",
    "You can read all of the git, and you change no file of the build",
    "You are the one that normally talks to the others",
  ]);
});
