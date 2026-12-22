// Turn test of E6.3: the workers wired to Arch. After "Reaching Keel", the
// five handler documents hold the same section, headed "Reaching Arch": the
// build starts from the live spec stack, up in its environment, not from
// loose documents; the stack is read with the Arch reader whose path is in
// KEEL_ARCH_READ, with the arch and the stack the hydration names and the
// worker's own creds, the same as in Keel unless the sign-in gives others for
// Arch; the password is in ARCH_PASS and never on a command line; the creds of
// another role are never used. It gives the command line once, and the
// commands info, first, next, line, trail, find and verdicts; it says that
// Arch governs the Arch stack parts by the user name and the password, that a
// refusal of Arch is not worked around, and that the Keel governs the parts
// of the Keel; and that where the arch is a file, Keel is alone: the stack is
// read from that file with the same reader, and the verdicts and the
// provenance are in the log file the hydration names. Here the command line
// is run with an arch on 127.0.0.1 where nothing listens, so that no test
// sends a sign-in to a live server (E3.10): the reader takes it and its
// password from ARCH_PASS, and says it cannot reach that arch. A worker
// reading the live stack is left to live judging (A7).
import { strict as assert } from "node:assert";
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { after, test } from "node:test";

const root = resolve(__dirname, "../../..");
const scratch = mkdtempSync(join(tmpdir(), "keel-turn-"));
after(() => rmSync(scratch, { recursive: true, force: true }));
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

test("E6.3: Reaching Arch comes after Reaching Keel, at its level, in each handler document", () => {
  for (const role of roles) {
    const path = `handlers/${role}.md`;
    const all = headings(read(path).split("\n"));
    const keel = all.findIndex(({ title }) => title === "Reaching Keel");
    const arch = all.findIndex(({ title }) => title === "Reaching Arch");
    assert.ok(keel > 0 && arch > keel, `${path}: not after Reaching Keel`);
    assert.equal(all[arch].level, all[keel].level, path);
    assert.deepEqual(
      all.slice(keel + 1, arch).filter(({ level }) => level <= all[keel].level),
      [],
      path,
    );
  }
});

test("E6.3: Reaching Arch is the same, word for word, in the five documents", () => {
  const texts = roles.map((role) =>
    section(`handlers/${role}.md`, "Reaching Arch"),
  );
  for (const text of texts.slice(1)) assert.equal(text, texts[0]);
});

test("E6.3: Reaching Arch says what the line says", () => {
  const text = section("handlers/orch.md", "Reaching Arch");
  for (const word of [
    "live spec stack",
    "not from loose documents",
    "KEEL_ARCH_READ",
    "your hydration names",
    "ARCH_PASS",
    "never on a command line",
    "another role",
    "governs",
    "not to be worked around",
    "a file",
    "log file",
  ]) {
    assert.ok(text.includes(word), `Reaching Arch does not say ${word}`);
  }
  for (const command of [
    "info",
    "first",
    "next",
    "line",
    "trail",
    "find",
    "verdicts",
  ]) {
    assert.match(
      text,
      new RegExp(`\`${command}\\b`),
      `Reaching Arch gives no command ${command}`,
    );
  }
});

// The one command line of the reader in Reaching Arch.
function commandLine(): string {
  const text = section("handlers/orch.md", "Reaching Arch");
  const lines = text
    .split("\n")
    .filter((line) => /\bnode\b.*\$\{?KEEL_ARCH_READ\}?/.test(line));
  assert.equal(lines.length, 1, "the command line is not given once");
  return lines[0].trim();
}

test("E6.3: the command line runs the reader of KEEL_ARCH_READ with the password in ARCH_PASS", () => {
  const line = commandLine();
  assert.match(line, /--pass-env ARCH_PASS\b/);
  assert.match(line, /--stack\b/);
  assert.match(line, /--user\b/);
  assert.doesNotMatch(line, /--pass-file|\$\{?ARCH_PASS\}?/);
});

function freePort(): Promise<number> {
  return new Promise((done) => {
    const probe = createServer().listen(0, "127.0.0.1", () => {
      const { port } = probe.address() as { port: number };
      probe.close(() => done(port));
    });
  });
}

test("E6.3: the command line, given its arch, stack, user and command, reaches for that arch with the password of ARCH_PASS", async () => {
  const arch = `http://127.0.0.1:${await freePort()}`;
  const password = randomBytes(12).toString("hex");
  const line = commandLine()
    .replace(/^\$\s*/, "")
    .replace(/"?<arch>"?/, JSON.stringify(arch))
    .replace(/"?<stack>"?/, '"Keel"')
    .replace(/"?<user>"?/, '"uma"')
    .replace(/<command>/, "info");
  assert.doesNotMatch(line, /<[a-z]+>/, `a part of it is not given: ${line}`);
  const ran = spawnSync("bash", ["-c", line], {
    cwd: scratch,
    env: {
      PATH: process.env.PATH,
      HOME: scratch,
      KEEL_ARCH_READ: join(root, "arch-reader/arch-read.mjs"),
      ARCH_PASS: password,
    },
    encoding: "utf8",
    timeout: 60_000,
  });
  const printed = `${ran.stdout}${ran.stderr}`;
  assert.notEqual(ran.status, 0, printed);
  assert.ok(printed.includes(`cannot reach ${arch}`), printed);
  assert.ok(!printed.includes(password), "the password is printed");
});
