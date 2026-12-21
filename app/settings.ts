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

// Every door of a level shut (E3.13); each starting level opens its own.
const shut: Omit<Level, "name" | "handler"> = {
  spinUp: [],
  spinUpOnlyWhenNoneAlive: false,
  spinDown: false,
  alive: false,
  nudge: [],
  flag: false,
  said: false,
  start: false,
  stop: false,
  sheetNew: false,
  sheet: "none",
  sheetCommit: false,
  push: false,
  pin: false,
  pinBack: false,
  settings: false,
};

// The first flow, named typical after the typical stack of the owner: the
// seven levels Keel starts with (E3.13), the permissions of E3.14 and the
// tasks of E3.15. It is data: from the moment an account is made it is that
// account's own, in settings.json, for the user to change.
const typical: Flow = {
  name: "typical",
  levels: [
    {
      ...shut,
      name: "owner",
      handler: null,
      spinUp: ["*"],
      spinDown: true,
      alive: true,
      nudge: ["*", "person"],
      flag: true,
      said: true,
      start: true,
      stop: true,
      sheetNew: true,
      sheet: "edit",
      sheetCommit: true,
      push: true,
      pin: true,
      pinBack: true,
      settings: true,
    },
    {
      ...shut,
      name: "arch",
      handler: "arch",
      nudge: ["*"],
      flag: true,
      sheet: "edit",
    },
    {
      ...shut,
      name: "orch",
      handler: "orch",
      spinUp: ["*"],
      spinDown: true,
      alive: true,
      nudge: ["*", "person"],
      flag: true,
      stop: true,
      sheetNew: true,
      sheet: "tick",
      pinBack: true,
    },
    {
      ...shut,
      name: "builder",
      handler: "builder",
      nudge: ["audit", "orch"],
      flag: true,
      sheet: "tick",
    },
    {
      ...shut,
      name: "audit",
      handler: "audit",
      nudge: ["builder", "judge", "orch"],
      flag: true,
      sheet: "tick",
      push: true,
    },
    {
      ...shut,
      name: "judge",
      handler: "judge",
      nudge: ["audit", "orch"],
      flag: true,
      sheet: "tick",
      pin: true,
      pinBack: true,
    },
    {
      ...shut,
      name: "observer",
      handler: "observer",
      spinUp: ["orch"],
      spinUpOnlyWhenNoneAlive: true,
      alive: true,
      nudge: ["judge", "builder", "audit", "orch", "person"],
      said: true,
      sheet: "read",
      sheetCommit: true,
    },
  ],
  permissions: {
    orch: { keel: "yes", arch: "read", git: "read", "live-host": "no" },
    builder: { keel: "yes", arch: "read", git: "write", "live-host": "no" },
    audit: { keel: "yes", arch: "write", git: "write", "live-host": "no" },
    judge: { keel: "yes", arch: "write", git: "write", "live-host": "yes" },
    observer: { keel: "yes", arch: "read", git: "read", "live-host": "no" },
    arch: { keel: "yes", arch: "write", git: "no", "live-host": "no" },
  },
  machine: {},
  tasks: [
    { role: "orch", task: "builder spun up on the block" },
    { role: "orch", task: "audit and judge hydrated" },
    { role: "orch", task: "next builder spun up" },
    { role: "orch", task: "handed off to the other orch" },
    { role: "builder", task: "tests of the block made first" },
    { role: "builder", task: "block built and checked with its tests" },
    { role: "builder", task: "work committed" },
    { role: "builder", task: "work pinned to its lines" },
    { role: "audit", task: "Prettier, lint and type checks run on the commit" },
    { role: "audit", task: "work pushed" },
    { role: "audit", task: "judge finished its job" },
    { role: "judge", task: "push accepted by the git" },
    { role: "judge", task: "CI and CD reports read" },
    { role: "judge", task: "pin pushed" },
    { role: "judge", task: "tested live" },
    { role: "judge", task: "verdict written" },
    { role: "judge", task: "provenance written where needed" },
  ],
};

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

// The settings an account starts with.
function first(): {
  flows: Flow[];
  flow: string;
  things: Thing[];
  git: { remote: string; branch: string };
  manifold: Manifold;
} {
  return {
    flows: [structuredClone(typical)],
    flow: typical.name,
    things: structuredClone(things),
    git: { remote: "", branch: "" },
    manifold: structuredClone(manifold),
  };
}

const settingsFile = (folder: string): string => join(folder, "settings.json");
const allSettings = (
  folder: string,
): Record<string, ReturnType<typeof first>> =>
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
