// Turn test of E7.4: the part "First orch" of handlers/orch.md, after the
// sections that are the same in all five, with the words of the line. By the
// provenance E7.4#1 and E7.4#3 (the owner's order of 12-22 ~06:15: no password
// on a command line, ever), the first orch saves the creds with ONE program,
// the one code block of the part: it reads its own prompt file,
// $KEEL_PRIVATE/$KEEL_WORKER.prompt, which holds its handler and the hydration
// the part gives the first orch (E5.6) with the creds file in it, and writes at
// the end of the copy of the handler of each role the heading "## Your
// sign-in" and under it the lines of that role, "<role> user: ...", "<role>
// password: ...", and, where the creds give them, "<role> arch user: ..." and
// "<role> arch password: ..."; into the copy of the orch the lines of every
// role. Here that program is run on a folder of copies of a build of the test;
// it prints no value and writes no other file. The orch signing in and
// starting the workers is left to live judging (A7, E0.3).
import { strict as assert } from "node:assert";
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { after, test } from "node:test";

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

const scratch = mkdtempSync(join(tmpdir(), "keel-turn-"));
after(() => rmSync(scratch, { recursive: true, force: true }));

test('E7.4: handlers/orch.md has the part "First orch" after the sections that are the same in all five', () => {
  isPart("handlers/orch.md", "First orch");
});

test("E7.4: First orch says what the line says", () => {
  says("handlers/orch.md", "First orch", [
    "The orch is the worker that orchestrates the runs, and there are always two",
    "When your hydration says you are the first orch",
    "the creds in it are now yours to hold, and you have permission to the user names and passwords of the agents of this build",
    "First you save them",
    'in the folder of copies your hydration names, you write at the end of the handler of each role the heading "Your sign-in" and under it the user name and the password of that role and of no other, with its creds for Arch where the creds give them',
    "into the copy of the handler of the orch you write the creds of every role, since every orch holds them",
    "Where a copy has that heading from an earlier build, you write over it",
    "You write creds in no other file, no saying and no log, and you take care that each handler gets the creds of its own role",
    "Keel refuses a worker that signs in with the creds of another level, and tells you",
    "Then you sign in, and the first thing you do is start the second orch, telling it to hydrate on its handler and sit idle",
    "Next you spin up the first observer and hydrate it with the handler of the observer",
    "Then you start the build: you spin up the builder of the block that is up",
  ]);
});

// The code blocks of a section.
const blocks = (text: string): string[] =>
  [...text.matchAll(/^```[a-z]*\n([\s\S]*?)^```/gm)].map(([, code]) => code);

test("E7.4: the first orch saves the creds into the copies with one program that reads its own prompt file, and names no value", () => {
  const code = blocks(section("handlers/orch.md", "First orch"));
  assert.equal(code.length, 1, "First orch has not one program");
  assert.ok(
    code[0].includes("$KEEL_PRIVATE/$KEEL_WORKER.prompt"),
    "the program does not read its own prompt file",
  );

  const copies = join(scratch, "copies of the build");
  const mine = join(scratch, "private");
  mkdirSync(copies);
  mkdirSync(mine);
  const secret = (): string => randomBytes(12).toString("hex");
  type Agent = {
    user: string;
    password: string;
    archUser?: string;
    archPassword?: string;
  };
  const agents: Record<string, Agent> = {
    orch: {
      user: "o-user",
      password: secret(),
      archUser: "o-arch",
      archPassword: secret(),
    },
    builder: { user: "b-user", password: secret() },
    audit: {
      user: "a-user",
      password: secret(),
      archUser: "a-arch",
      archPassword: secret(),
    },
    judge: { user: "j-user", password: secret() },
    observer: { user: "v-user", password: secret() },
    arch: { user: "r-user", password: secret() },
  };
  const creds = JSON.stringify(
    {
      arch: "https://arch.invalid",
      stack: "A stack",
      repo: join(scratch, "repo"),
      agents,
    },
    null,
    2,
  );
  const handler = read("handlers/orch.md");
  const before: Record<string, string> = {
    "orch.md": handler,
    "builder.md":
      "# builder\n\nThe words of the builder.\n\n## Your sign-in\n\nbuilder user: an-earlier-user\nbuilder password: an-earlier-password\n",
    "audit.md": "# audit\n",
    "judge.md": "# judge\n",
    "observer.md": "# observer\n",
    "arch.md": "# arch\n",
  };
  for (const [name, text] of Object.entries(before)) {
    writeFileSync(join(copies, name), text);
  }
  writeFileSync(
    join(mine, "orch-1.prompt"),
    `${handler}\n\nFirst orch. The user said go. The copies of the handlers of this build are in ${copies}. The creds of this build are:\n${creds}\n`,
    { mode: 0o600 },
  );
  const lines = (role: string): string[] => {
    const one = agents[role];
    return [
      `${role} user: ${one.user}`,
      `${role} password: ${one.password}`,
      ...(one.archUser ? [`${role} arch user: ${one.archUser}`] : []),
      ...(one.archPassword
        ? [`${role} arch password: ${one.archPassword}`]
        : []),
    ];
  };
  const values = Object.values(agents).flatMap((one) =>
    [one.password, one.archPassword].filter((v): v is string => !!v),
  );

  for (let run = 1; run <= 2; run += 1) {
    const ran = spawnSync("bash", ["-c", code[0]], {
      cwd: scratch,
      encoding: "utf8",
      env: {
        PATH: process.env.PATH,
        HOME: scratch,
        KEEL_URL: "http://127.0.0.1:9/keel",
        KEEL_WORKER: "orch-1",
        KEEL_ROLE: "orch",
        KEEL_HANDLERS: copies,
        KEEL_PRIVATE: mine,
      },
    });
    assert.equal(ran.status, 0, `${ran.stdout}${ran.stderr}`);
    for (const value of values) {
      assert.ok(
        !`${ran.stdout}${ran.stderr}`.includes(value),
        "the program prints a password",
      );
    }
    assert.deepEqual(readdirSync(copies).sort(), Object.keys(before).sort());
    assert.deepEqual(readdirSync(mine), ["orch-1.prompt"]);
    for (const name of Object.keys(before)) {
      const role = name.replace(/\.md$/, "");
      const text = readFileSync(join(copies, name), "utf8");
      const all = headings(text.split("\n")).filter(
        (one) => one.title === "Your sign-in",
      );
      assert.equal(all.length, 1, `${name} has not one sign-in`);
      const [head, under] = text.split(/^## Your sign-in[ \t]*$/m);
      assert.equal(
        head.trimEnd(),
        before[name].split(/^## Your sign-in[ \t]*$/m)[0].trimEnd(),
        `${name} is changed above its sign-in`,
      );
      const written = under.split("\n").filter((line) => line.trim() !== "");
      const expected =
        role === "orch" ? Object.keys(agents).flatMap(lines) : lines(role);
      assert.deepEqual(
        written.sort(),
        [...expected].sort(),
        `the sign-in of ${name}`,
      );
    }
  }
});
