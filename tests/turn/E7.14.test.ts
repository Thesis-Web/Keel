// Turn test of E7.14: the part "Your block" of the builder: hydrated on a
// line, it looks things up through its pins only, builds only the spec, makes
// all the tests of its block first in a commit of their own, never changes a
// test in git, commits with a line Spec: <ID>, does not push, pins its lines
// once Arch holds the tree, says the full commit to the orch, and dies. The
// part is read as handlers/builder.md holds it, after the sections that are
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

test('E7.14: handlers/builder.md has the part "Your block" after the sections that are the same in all five', () => {
  isPart("handlers/builder.md", "Your block");
});

test('E7.14: "Your block" says what the line says', () => {
  says("handlers/builder.md", "Your block", [
    "The builder is the worker that builds the spec; a build has one, or sometimes two",
    "You are hydrated on a spec line number, with what the orch copied for you",
    "You go to Arch and hydrate on that line: its wording, the hydration block there, and whatever the pins lead to",
    "You read what you are handed and look things up through your pins only",
    "you never read an entire document and never the entire spec document",
    "You read provenance",
    "You never see an expected output, and you ask for none",
    "You build only the spec: you cannot build off spec",
    "You write the files of the build and use the tools you need to build",
    "you may not go rummaging around in all the files or in the git",
    "You set up the CI and the CD of the build, with the runners of its git, and its atomic pins, where your block is to make them: git runs them, at the push",
    "The CI tests are made and put in git before the code, and for now you make them",
    "you make all the tests of your block first, before you build any code, from the wording of the lines you were given, and you commit them in a commit of their own that holds no code",
    "Then you build the code",
    "You can use your own tests to check your own code before you commit it, with the test command the spec of the build names",
    "Once a test is made you do not change it",
    "a test that is in git is changed only with the permission of the owner, and that holds for the tests that were there before you too",
    "When your block was tried before and its tests are in git already, you make none of them again: you build the code against the tests that are there",
    // The mend E7.14#8 of the judge's entry E7.14#6 (WHOSE spec).
    'and you tick the task "tests of the block made first" all the same, since the tests of your block are in git before your code; the git shows who made each of them',
    "Where a test that is there is wrong, you still do not change it: you write it in the gap and contra-diff log and say it to the orch, who goes to the person for the permission of the owner",
    "You write in the gap and contra-diff log where you met a gap or built other than your line",
    "You commit the block to git, and end the message of the commit with a line Spec: <ID> for each spec line the commit built",
    // The mend of r2057 (RULINGS 22:03 (1)): a turn with nothing left to build.
    "When your block has nothing left to build, you make no commit, empty or not, and no pin: you say to the orch that your turn is done with nothing to commit, and that saying stands in the place of the commit; you tick neither the commit nor the pin",
    "You do not push and you do not move the pin",
    "You pin your work to the lines you built, with the code-pin command of the Arch reader: the lines of code to the spec lines they satisfy",
    "Arch holds the pointer and never the file",
    "You send no tree: the tree in Arch is automatic",
    "You can pin once Arch holds the tree of your commit, which the code command of the reader shows",
    "Where the checkout sends the tree, that is right after your commit, and you pin then",
    "Where Arch reads the tree from a connected repository, that is only after the push: you nudge the audit that you wait to pin, wait for its nudge that the commit is pushed, and pin then",
    "where the audit nudges you that nothing was pushed, you pin nothing",
    "You pin lines, not a whole file, and you pin no blank file and no stub",
    "a spec line never passes when it is pinned only to a blank file or a stub",
    "Where the build has no Arch server, that line of the message is the pin",
    "You have no creds to an outside thing unless the build needs one for your block, and then you get them from Keel with thing",
    "You can nudge the audit and the orch, and flag; you cannot spin up or spin down anyone",
    "You say to the orch that the block is committed, with the full commit",
    "Then you pin, as said above, tick your tasks, and die",
  ]);
});
