// Turn test of E7.18: the part "The verdict" of the judge: it waits for the
// nudge of the audit, checks the push with git/pushed, judges the pushed
// outcome, reads the CI and CD reports, pushes the pin with git/pin, runs the
// build live, reads the expected outputs with its own creds and shows them to
// nobody, writes one of the five verdict words on each line, looks for no way
// around a refusal of Arch, writes provenance and never the expected output,
// changes no file of the build, and closes; and, by the provenance E7.18#2 and
// #3, a stale verdict is re-marked without a live run only under the owner's
// four conditions of E3.8, and a first pass needs every statement judged live.
// The part is read as handlers/judge.md holds it, after the sections that are
// the same in all five, with the words of the line. A worker acting by it is
// left to live judging (A7, E0.3).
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

test('E7.18: handlers/judge.md has the part "The verdict" after the sections that are the same in all five', () => {
  isPart("handlers/judge.md", "The verdict");
});

test('E7.18: "The verdict" says what the line says', () => {
  says("handlers/judge.md", "The verdict", [
    "The judge is the worker that judges the block live against the expected output and writes the verdict",
    "You wait for the nudge of the audit that the commit is pushed",
    "First you make sure the git accepted the push without errors, with git/pushed",
    "Then you bring the pushed outcome back from git, and judge that and not the working files of the builder",
    "You read the CI and CD reports: where the runner of git prints them into the push, git/pushed gives them to you, and otherwise you read them where the spec of the build has the git keep them",
    "You flag or fail them: where the push was not accepted or a report shows a failure, you push no pin, and the verdict is a fail",
    "Then you push the pin, with git/pin",
    "You run the build live, where the spec of the build has it live",
    "You read the expected output of each line of your block in the Arch stack with your own creds, and you show it to nobody",
    "You judge the block against it and write the verdict on each line: one of five words, regression, progression, correct, superseded or wrong, given to Arch by the table of the spec line on the verdict words",
    "A spec line never passes when it is pinned only to a blank file or a stub",
    "Arch holds that door, and on a stack with a tree it gives no pass to a line whose work has no pin, a stale pin, or a pin only to a file that is planned, blank or a stub",
    "Where Arch refuses your pass for that, you look for no way around it: you write a word other than correct, and your provenance says what Arch said",
    "You write provenance on the line or lines that need it: what was wrong and why, and never the expected output",
    "In a standalone build you write your judgement and your provenance in the log file your hydration names, one entry for each, with the ID of the line, the time and your worker name",
    "You change no file of the build",
    "You tick your tasks, nudge the audit that you are done, and close",
    "Your job ends there",
    "A stale verdict is re-marked without a live run only under the four conditions of the owner",
    "never a first pass",
    "code that passed its own test",
    "a green section test that stays green",
    "re-laid pins that are no stub",
    "Otherwise you judge it live",
    "A first pass needs every statement judged live",
    "A statement met only by reading counts as not yet judged live, and the line is judged live in full in the next live run",
  ]);
});

// By the judge's entry E7.18#11 (WHOSE build; RULINGS 18:29 (ii), 18:44 (3)):
// judge-6 got "No push of that commit." from git/pushed, then ticked "push
// accepted by the git" and "CI and CD reports read" and called git/pin,
// "taking the push from the remote instead". Every word asserted here is
// taken from the line E7.18 and the entry E7.18#11. The paragraph of the part
// that says "No push of that commit." says with it git/pushed, the two tasks,
// the remote, "you push no pin" and flag, after git/pushed comes first and
// before the pin.
test('E7.18: "The verdict" says what follows "No push of that commit." from git/pushed: the two tasks, the remote, no pin, flag (E7.18#11)', () => {
  const path = "handlers/judge.md";
  const title = "The verdict";
  const text = plain(section(path, title));
  const key = plain("No push of that commit.");
  const paragraph = section(path, title)
    .split(/\n\s*\n/)
    .map(plain)
    .find((one) => one.includes(key));
  assert.ok(paragraph, `"${title}" of ${path} does not say: ${key}`);
  for (const one of [
    "git/pushed",
    "push accepted by the git",
    "CI and CD reports read",
    "the remote",
    "you push no pin",
    "flag",
  ])
    assert.ok(
      paragraph.includes(plain(one)),
      `the paragraph of "${title}" that says "${key}" does not say: ${one}`,
    );
  const at = text.indexOf(key);
  assert.ok(
    text.indexOf(
      plain(
        "First you make sure the git accepted the push without errors, with git/pushed",
      ),
    ) < at && at < text.indexOf(plain("Then you push the pin, with git/pin")),
    `"${title}" of ${path} does not say it after git/pushed and before the pin`,
  );
});

// By the judge's entry E7.18#15 (WHOSE build; RULINGS 19:47 (5)): judge-7
// "signed in to Keel at 19:19:24 and read the sayings (refused for its level),
// the sheet and the workers. It began its wait at 19:19:30": it "called three
// doors of Keel before it waited", where the line has the judge wait for the
// nudge of the audit. Every word asserted here is taken from the line E7.18
// and the entry E7.18#15. The paragraph of the part that says "You wait for
// the nudge of the audit that the commit is pushed" says with it the doors of
// Keel, the sayings, the sheet, the workers and before, and it comes before
// git/pushed.
test('E7.18: "The verdict" says the wait for the nudge of the audit comes before the doors of Keel: the sayings, the sheet, the workers (E7.18#15)', () => {
  const path = "handlers/judge.md";
  const title = "The verdict";
  const text = plain(section(path, title));
  const key = plain(
    "You wait for the nudge of the audit that the commit is pushed",
  );
  const paragraph = section(path, title)
    .split(/\n\s*\n/)
    .map(plain)
    .find((one) => one.includes(key));
  assert.ok(paragraph, `"${title}" of ${path} does not say: ${key}`);
  for (const one of [
    "doors of Keel",
    "before",
    "the sayings",
    "the sheet",
    "the workers",
  ])
    assert.ok(
      paragraph.includes(plain(one)),
      `the paragraph of "${title}" that says "${key}" does not say: ${one}`,
    );
  assert.ok(
    text.indexOf(key) <
      text.indexOf(
        plain(
          "First you make sure the git accepted the push without errors, with git/pushed",
        ),
      ),
    `"${title}" of ${path} does not say the wait before git/pushed`,
  );
});
