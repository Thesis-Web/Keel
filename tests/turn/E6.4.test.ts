// Turn test of E6.4: the workers wired to git. After "Reaching Arch", the
// five handler documents hold the same section, headed "Reaching git": the
// repo of the build is the folder the worker was started in, read with the
// git of the machine; the worker sets no remote, changes no setting of git and
// writes no cred; the outcome of every turn is committed and pushed there, and
// brought back from there for the judge; the push and the pin are doors of
// Keel, nobody runs a push with git, and the one whose level has the door asks
// Keel for it with git/push, git/pin or git/pin-back; who commits, who pushes
// and who moves the pin is in the part of the document for the role. No
// command in a handler document pushes with git, sets a remote or changes a
// setting of git. A worker reaching git is left to live judging (A7).
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";

const root = resolve(__dirname, "../../..");
const roles = ["orch", "builder", "audit", "judge", "observer"];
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

test("E6.4: Reaching git comes after Reaching Arch, at its level, in each handler document", () => {
  for (const role of roles) {
    const path = `handlers/${role}.md`;
    const all = headings(read(path).split("\n"));
    const arch = all.findIndex(({ title }) => title === "Reaching Arch");
    const git = all.findIndex(({ title }) => title === "Reaching git");
    assert.ok(arch > 0 && git > arch, `${path}: not after Reaching Arch`);
    assert.equal(all[git].level, all[arch].level, path);
    assert.deepEqual(
      all.slice(arch + 1, git).filter(({ level }) => level <= all[arch].level),
      [],
      path,
    );
  }
});

test("E6.4: Reaching git is the same, word for word, in the five documents", () => {
  const texts = roles.map((role) =>
    section(`handlers/${role}.md`, "Reaching git"),
  );
  for (const text of texts.slice(1)) assert.equal(text, texts[0]);
});

test("E6.4: Reaching git says what the line says", () => {
  const text = section("handlers/orch.md", "Reaching git");
  for (const word of [
    "the folder you were started in",
    "the git of this machine",
    "no remote",
    "no setting of git",
    "no cred",
    "committed and pushed",
    "for the judge",
    "doors of Keel",
    "nobody runs a push with git",
    "git/push",
    "git/pin",
    "git/pin-back",
    "for your role",
  ]) {
    assert.ok(text.includes(word), `Reaching git does not say ${word}`);
  }
});

test("E6.4: no command in a handler document pushes with git, sets a remote or changes a setting of git", () => {
  for (const role of roles) {
    const code = [
      ...read(`handlers/${role}.md`).matchAll(/^```[a-z]*\n([\s\S]*?)^```/gm),
    ]
      .map(([, block]) => block)
      .join("\n");
    assert.doesNotMatch(code, /\bgit\s+(push|remote|config)\b/, role);
  }
});
