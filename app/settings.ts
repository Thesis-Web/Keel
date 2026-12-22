// The settings of each account (E3.14): the file settings.json of the data
// folder, readable by the user of the service only. For each account, from the
// moment the script account makes it: its flows, the name of the flow in
// force, its things with their creds, the remote and the branch of its git
// setup, and its manifold (E3.16). A user can keep several flows, one for each
// type of build; an account starts with one, typical.
import { randomBytes } from "node:crypto";
import {
  closeSync,
  fsyncSync,
  mkdirSync,
  openSync,
  readFileSync,
  renameSync,
  writeSync,
} from "node:fs";
import { dirname, join } from "node:path";
import type { Flow, Level, Manifold, Thing } from "./records.js";

// A file of the data folder, or what it holds while it is not there.
export function readKept<T>(file: string, none: T): T {
  try {
    return JSON.parse(readFileSync(file, "utf8")) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return none;
    throw error;
  }
}

// Writes a file of the data folder whole, readable by the user of the service
// only: to a file of its own first, which then takes its name, as Arch writes.
export function writeKept(file: string, value: unknown): void {
  mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
  const next = `${file}.${randomBytes(4).toString("hex")}.next`;
  const fd = openSync(next, "w", 0o600);
  try {
    writeSync(fd, `${JSON.stringify(value, null, 2)}\n`);
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }
  renameSync(next, file);
}

// The first flow, named typical after the typical stack of the owner, is data
// of its own: app/typical.json, with its levels (E3.13), its permissions
// (E3.14) and its tasks (E3.15). From dist/app/ it is ../../app/typical.json.
// From the moment an account is made, a copy of it is that account's own, in
// settings.json, for the user to change.
const typical = JSON.parse(
  readFileSync(join(__dirname, "..", "..", "app", "typical.json"), "utf8"),
) as Flow;

// The things Keel starts with; a user adds a thing and its creds.
const things: Thing[] = [
  { name: "keel", creds: "" },
  { name: "arch", creds: "" },
  { name: "git", creds: "" },
  { name: "live-host", creds: "" },
];

// The part of the manifold in Keel (E3.16): the git seam starts plugged into
// arch, so that Keel uses the git system Arch has already; the other seams
// start at own.
const manifold: Manifold = {
  app: "keel",
  seams: {
    "sign-in": { use: "own", app: null },
    stack: { use: "own", app: null },
    git: { use: "plugged", app: "arch" },
    handlers: { use: "own", app: null },
    build: { use: "own", app: null },
    watch: { use: "own", app: null },
  },
};

// The settings of an account: its flows, the name of the flow in force, its
// things with their creds, its git setup and its manifold; and testsFirst,
// the switch of the check of git that the tests came first, true from the
// start (E6.9).
export type AccountSettings = {
  flows: Flow[];
  flow: string;
  things: Thing[];
  git: { remote: string; branch: string };
  manifold: Manifold;
  testsFirst: boolean;
};

// The settings an account starts with.
function first(): AccountSettings {
  return {
    flows: [structuredClone(typical)],
    flow: typical.name,
    things: structuredClone(things),
    git: { remote: "", branch: "" },
    manifold: structuredClone(manifold),
    testsFirst: true,
  };
}

const settingsFile = (folder: string): string => join(folder, "settings.json");
const allSettings = (folder: string): Record<string, AccountSettings> =>
  readKept(settingsFile(folder), {});

// Keeps the settings of an account from the moment it is made: the settings
// it starts with, where it has none yet.
export function keepSettings(folder: string, account: string): void {
  const all = allSettings(folder);
  if (Object.hasOwn(all, account)) return;
  all[account] = first();
  writeKept(settingsFile(folder), all);
}

// The levels of the flow in force of an account, or null where it has none.
export function levelsInForce(folder: string, account: string): Level[] | null {
  const all = allSettings(folder);
  if (!Object.hasOwn(all, account)) return null;
  const own = all[account];
  return own.flows.find((flow) => flow.name === own.flow)?.levels ?? null;
}

// A copy of the flow typical made before a later line added to it gets what
// it lacks from app/typical.json: each of its levels the fields of the level
// of the same name there (E4.3: spinDownWhenNoneAlive), an empty machine the
// entries of the roles there (E5.7), and no models the models there (E6.8).
// Another flow saved before E6.8 has no model for any role.
function filled(flow: Flow): Flow {
  if (flow.name !== typical.name) {
    flow.models ??= {};
    return flow;
  }
  for (const level of flow.levels) {
    const from = typical.levels.find((one) => one.name === level.name);
    if (from) Object.assign(level, { ...from, ...level });
  }
  if (Object.keys(flow.machine ?? {}).length === 0) {
    flow.machine = structuredClone(typical.machine);
  }
  flow.models ??= structuredClone(typical.models);
  return flow;
}

// The settings of an account, as they are at this moment (E4.15), or null
// where it has none.
export function settingsOf(
  folder: string,
  account: string,
): AccountSettings | null {
  const all = allSettings(folder);
  if (!Object.hasOwn(all, account)) return null;
  all[account].flows.forEach(filled);
  // An account kept before E6.9 has the check on, as from the start.
  all[account].testsFirst ??= true;
  return all[account];
}

// Writes the settings of an account, and leaves those of every other account
// as they are.
export function keepSettingsOf(
  folder: string,
  account: string,
  own: AccountSettings,
): void {
  const all = allSettings(folder);
  all[account] = own;
  writeKept(settingsFile(folder), all);
}
