// The sign-ins of Keel (E3.2), kept in the file accounts.json of the data
// folder: the folder of the setting KEEL_DATA, and without it
// /home/deploy/keel/data. No password is kept: for each sign-in a salt of its
// own and the scrypt hash of the password with that salt, at the cost the
// crypto of Node gives by default. Keel has no sign-up: the account of a user
// is made on the server by the script account of package.json:
//
//   npm run account -- <name> --pass-file <file>
//     makes the account of a person, or sets the password of a sign-in
//     again, a person's or an agent's, and changes nothing else of it;
//   npm run account -- <name> --pass-file <file> --under <account> --level <level>
//     makes an agent under that account.
//
// The password is the first line of the pass file. The rules of a name and of
// a password are those of the login of Arch (its build 43).
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import type { SignIn } from "./records.js";
import {
  keepSettings,
  levelsInForce,
  readKept,
  writeKept,
} from "./settings.js";

export const dataFolder = (): string =>
  process.env.KEEL_DATA || "/home/deploy/keel/data";

const accountsFile = (folder: string): string => join(folder, "accounts.json");

// The sign-ins as they are kept: each with the salt and the hash of its
// password.
export function signIns(
  folder: string,
): (SignIn & { salt: string; hash: string })[] {
  return readKept(accountsFile(folder), []);
}

// A salt of its own, and the scrypt hash of the password with that salt.
export function hashed(password: string): { salt: string; hash: string } {
  const salt = randomBytes(16);
  return {
    salt: salt.toString("base64"),
    hash: scryptSync(password, salt, 32).toString("base64"),
  };
}

// The sign-in of a name and its password (E4.1), or null where the name is
// not signed in or the password is not its own.
export function checked(
  folder: string,
  name: string,
  password: string,
): (SignIn & { salt: string; hash: string }) | null {
  const found = signIns(folder).find((one) => one.name === name);
  if (!found) return null;
  const hash = Buffer.from(found.hash, "base64");
  const made = scryptSync(
    password,
    Buffer.from(found.salt, "base64"),
    hash.length,
  );
  return timingSafeEqual(made, hash) ? found : null;
}

// Writes the sign-ins whole, as signIns() reads them.
export function keepSignIns(
  folder: string,
  all: (SignIn & { salt: string; hash: string })[],
): void {
  writeKept(accountsFile(folder), all);
}

// What is wrong with a name or a password by the rules of the login of Arch,
// or null where nothing is.
export function nameRule(name: string): string | null {
  return /^[a-zA-Z0-9_.-]{1,48}$/.test(name)
    ? null
    : "Use 1–48 letters, digits, periods, hyphens or underscores for the name.";
}
export function passwordRule(password: string): string | null {
  return password.length >= 12 && password.length <= 256
    ? null
    : "Use 12–256 characters for the password.";
}

// The script account: what it did, in one line, or an Error that says why it
// did nothing.
function account(args: string[]): string {
  const usage =
    "npm run account -- <name> --pass-file <file> [--under <account> --level <level>]";
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      "pass-file": { type: "string" },
      under: { type: "string" },
      level: { type: "string" },
    },
  });
  const { under, level } = values;
  const passFile = values["pass-file"];
  if (
    positionals.length !== 1 ||
    passFile === undefined ||
    (under === undefined) !== (level === undefined)
  ) {
    throw new Error(usage);
  }
  const [name] = positionals;
  const badName = nameRule(name);
  if (badName !== null) throw new Error(badName);
  const password = readFileSync(passFile, "utf8")
    .split("\n")[0]
    .replace(/\r$/, "");
  const badPassword = passwordRule(password);
  if (badPassword !== null) throw new Error(badPassword);

  const folder = dataFolder();
  const all = signIns(folder);
  const found = all.find((one) => one.name === name);

  if (under === undefined || level === undefined) {
    // On a name that is signed in already, the password is set again and
    // nothing else: an agent keeps its account, its level and off.
    if (found) {
      if (found.kind === "person") keepSettings(folder, name);
      Object.assign(found, hashed(password));
      writeKept(accountsFile(folder), all);
      return `The password of ${name} is set again.`;
    }
    keepSettings(folder, name);
    all.push({
      name,
      kind: "person",
      level: "owner",
      account: name,
      off: false,
      ...hashed(password),
    });
    writeKept(accountsFile(folder), all);
    return `The account of ${name} is made.`;
  }

  if (found) {
    throw new Error(
      `${name} is a sign-in already: nothing done. To set its password again: npm run account -- ${name} --pass-file <file>`,
    );
  }
  if (!all.some((one) => one.name === under && one.kind === "person")) {
    throw new Error(`${under} is not the account of a person: nothing done.`);
  }
  if (!(levelsInForce(folder, under) ?? []).some((one) => one.name === level)) {
    throw new Error(
      `${level} is not a level of the flow in force of ${under}: nothing done.`,
    );
  }
  all.push({
    name,
    kind: "agent",
    level,
    account: under,
    off: false,
    ...hashed(password),
  });
  writeKept(accountsFile(folder), all);
  return `The agent ${name} is made under ${under}, at the level ${level}.`;
}

if (require.main === module) {
  try {
    console.log(account(process.argv.slice(2)));
  } catch (error) {
    console.error((error as Error).message);
    process.exitCode = 1;
  }
}
