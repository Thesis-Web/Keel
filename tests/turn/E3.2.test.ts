// Turn test of E3.2: the login of Keel. The type SignIn in app/records.ts;
// app/accounts.ts, which keeps the sign-ins in accounts.json in the folder of
// KEEL_DATA, with a salt of its own for each and the scrypt hash of the
// password with that salt, and no password; and the script account of
// package.json, run here with KEEL_DATA in a scratch folder: `<name>
// --pass-file <file>` makes the account of a person or sets its password
// again, and with `--under <account> --level <level>` it makes an agent under
// that account. Left to live judging: the folder /home/deploy/keel/data
// without KEEL_DATA, on the server, and that no value of Keel lets in more
// than one sign-in, which the routes of section 4 show.
import { strict as assert } from "node:assert";
import { spawnSync } from "node:child_process";
import { scryptSync } from "node:crypto";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { after, test } from "node:test";
import * as ts from "typescript";

const root = resolve(__dirname, "../../..");
const scratch = mkdtempSync(join(tmpdir(), "keel-E3.2-"));
after(() => rmSync(scratch, { recursive: true, force: true }));
const data = join(scratch, "data");
mkdirSync(data);

// Compiles, apart from the repo, a file that holds a shape of app/records.ts
// to the type its line gives, and answers the errors.
function same(names: string[], name: string, type: string): string[] {
  const folder = mkdtempSync(join(scratch, "shape-"));
  const records = relative(folder, join(root, "app/records.js"));
  const spec = JSON.stringify(
    records.startsWith(".") ? records : `./${records}`,
  );
  const file = join(folder, "shape.ts");
  writeFileSync(
    file,
    [
      `import type { ${names.join(", ")} } from ${spec};`,
      `type Flat<T> = { [K in keyof T]: T[K] };`,
      `type Same<A, B> = (<T>() => T extends Flat<A> ? 1 : 2) extends <T>() => T extends Flat<B> ? 1 : 2 ? true : false;`,
      `export const same: Same<${name}, ${type}> = true;`,
      ``,
    ].join("\n"),
  );
  const program = ts.createProgram([file], {
    strict: true,
    noEmit: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    types: [],
    skipLibCheck: true,
  });
  return ts
    .getPreEmitDiagnostics(program)
    .map((one) => ts.flattenDiagnosticMessageText(one.messageText, " "));
}

function passFile(name: string, password: string): string {
  const file = join(scratch, `${name}.pass`);
  writeFileSync(file, `${password}\n`, { mode: 0o600 });
  return file;
}

function account(...args: string[]): { status: number | null; out: string } {
  const run = spawnSync("npm", ["run", "account", "--", ...args], {
    cwd: root,
    env: { ...process.env, KEEL_DATA: data },
    encoding: "utf8",
  });
  return { status: run.status, out: `${run.stdout}${run.stderr}` };
}

// Every object inside a JSON value, and every text.
function objects(value: unknown): Record<string, unknown>[] {
  if (Array.isArray(value)) return value.flatMap(objects);
  if (value === null || typeof value !== "object") return [];
  const object = value as Record<string, unknown>;
  return [object, ...Object.values(object).flatMap(objects)];
}
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value === null || typeof value !== "object") return [];
  return Object.values(value).flatMap(strings);
}

const kept = (): string => readFileSync(join(data, "accounts.json"), "utf8");

function signIn(name: string): Record<string, unknown> {
  const found = objects(JSON.parse(kept())).filter(
    (object) => object.name === name && "kind" in object,
  );
  assert.equal(found.length, 1, `accounts.json holds ${found.length} ${name}`);
  return found[0];
}

function decodings(text: string, raw: boolean): Buffer[] {
  const found = raw ? [Buffer.from(text, "utf8")] : [];
  if (/^([0-9a-f]{2})+$/i.test(text)) found.push(Buffer.from(text, "hex"));
  if (/^[A-Za-z0-9+/_-]+={0,2}$/.test(text)) {
    found.push(Buffer.from(text, "base64"));
  }
  return found;
}

// Whether a kept sign-in holds the scrypt hash of the password with a salt
// it also holds, in whatever text the file writes them.
function hashedWith(one: Record<string, unknown>, password: string): boolean {
  const own = new Set([one.name, one.kind, one.level, one.account]);
  const parts = strings(one)
    .filter((text) => !own.has(text))
    .flatMap((text) => [text, ...text.split(/[$:.]/)])
    .filter((text) => text.length >= 8);
  for (const hash of parts) {
    for (const key of decodings(hash, false)) {
      if (key.length < 16) continue;
      for (const salt of parts) {
        if (salt === hash) continue;
        for (const bytes of decodings(salt, true)) {
          if (scryptSync(password, bytes, key.length).equals(key)) return true;
        }
      }
    }
  }
  return false;
}

test("E3.2: the type SignIn is the one the line gives", () => {
  assert.deepEqual(
    same(
      ["SignIn"],
      "SignIn",
      `{ name: string; kind: "person" | "agent"; level: string; account: string; off: boolean }`,
    ),
    [],
  );
});

test("E3.2: app/accounts.ts is there, and package.json has the script account", () => {
  assert.notEqual(
    readFileSync(join(root, "app/accounts.ts"), "utf8").trim(),
    "",
  );
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  assert.equal(typeof pkg.scripts.account, "string");
});

test("E3.2: <name> --pass-file makes the account of a person, with a salt and the scrypt hash and no password", () => {
  const password = "the-first-one-of-cora";
  const made = account("cora", "--pass-file", passFile("cora", password));
  assert.equal(made.status, 0, made.out);
  const cora = signIn("cora");
  assert.equal(cora.kind, "person");
  assert.equal(cora.account, "cora");
  assert.equal(cora.level, "owner");
  assert.equal(cora.off, false);
  assert.ok(hashedWith(cora, password), "no salt and scrypt hash");
  for (const shown of [
    password,
    Buffer.from(password).toString("hex"),
    Buffer.from(password).toString("base64"),
  ]) {
    assert.ok(!kept().includes(shown), "accounts.json holds the password");
  }
});

test("E3.2: each sign-in has a salt of its own", () => {
  const password = "one-password-for-two";
  for (const name of ["dell", "edna"]) {
    const made = account(name, "--pass-file", passFile(name, password));
    assert.equal(made.status, 0, made.out);
  }
  const dell = new Set(strings(signIn("dell")));
  const edna = strings(signIn("edna")).filter(
    (text) => !["edna", "person", "owner"].includes(text),
  );
  assert.ok(
    edna.every((text) => !dell.has(text)),
    "two sign-ins share a salt",
  );
});

test("E3.2: again on the same name, it sets the password again, one name one sign-in", () => {
  const second = "the-second-one-of-cora";
  const again = account("cora", "--pass-file", passFile("cora-2", second));
  assert.equal(again.status, 0, again.out);
  const cora = signIn("cora");
  assert.ok(hashedWith(cora, second));
  assert.ok(!hashedWith(cora, "the-first-one-of-cora"));
});

test("E3.2: with --under and --level it makes an agent under that account", () => {
  const password = "the-builder-under-cora";
  const made = account(
    "cora-builder",
    "--pass-file",
    passFile("cora-builder", password),
    "--under",
    "cora",
    "--level",
    "builder",
  );
  assert.equal(made.status, 0, made.out);
  const agent = signIn("cora-builder");
  assert.equal(agent.kind, "agent");
  assert.equal(agent.account, "cora");
  assert.equal(agent.level, "builder");
  assert.equal(agent.off, false);
  assert.ok(hashedWith(agent, password));
});

// The architect's ruling for the owner (L411), 12-21: the first form on the
// name of an agent sets that agent's password again, and nothing else.
test("E3.2: <name> --pass-file on the name of an agent sets its password again, and its account, level and off stay as they were", () => {
  const before = signIn("cora-builder");
  const others = JSON.stringify(
    objects(JSON.parse(kept())).filter(
      (object) => "kind" in object && object.name !== "cora-builder",
    ),
  );
  const settings = readFileSync(join(data, "settings.json"), "utf8");
  const password = "the-builder-under-cora-again";
  const again = account(
    "cora-builder",
    "--pass-file",
    passFile("cora-builder-2", password),
  );
  assert.equal(again.status, 0, again.out);
  const agent = signIn("cora-builder");
  assert.equal(agent.kind, "agent");
  assert.equal(agent.account, before.account);
  assert.equal(agent.level, before.level);
  assert.equal(agent.off, before.off);
  assert.ok(hashedWith(agent, password), "the new password is not set");
  assert.ok(!hashedWith(agent, "the-builder-under-cora"));
  assert.equal(
    JSON.stringify(
      objects(JSON.parse(kept())).filter(
        (object) => "kind" in object && object.name !== "cora-builder",
      ),
    ),
    others,
    "another sign-in changed",
  );
  assert.equal(
    readFileSync(join(data, "settings.json"), "utf8"),
    settings,
    "settings.json changed",
  );
});
