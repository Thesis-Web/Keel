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
import { randomBytes, scryptSync } from "node:crypto";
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
function hashed(password: string): { salt: string; hash: string } {
  const salt = randomBytes(16);
  return {
    salt: salt.toString("base64"),
    hash: scryptSync(password, salt, 32).toString("base64"),
  };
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
  if (!/^[a-zA-Z0-9_.-]{1,48}$/.test(name)) {
    throw new Error(
      "Use 1–48 letters, digits, periods, hyphens or underscores for the name.",
    );
  }
  const password = readFileSync(passFile, "utf8")
    .split("\n")[0]
    .replace(/\r$/, "");
  if (password.length < 12 || password.length > 256) {
    throw new Error("Use 12–256 characters for the password.");
  }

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
