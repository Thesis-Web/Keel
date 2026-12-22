// The shapes of what crosses the API of Keel, as TypeScript types, and no code
// that runs: this file imports nothing. app/, local/ and mcp/ take their shapes
// from it. Keel is made of three things, a web app, the handlers and the
// workers the handlers run, and its data is of those three only.

// A sign-in (E3.2). name is the user name, and one name is one sign-in;
// account is the person the sign-in is under, and for that person it is their
// own name; level is the name of a level, owner for the person of an account;
// off is true while the creds are cancelled.
export type SignIn = {
  name: string;
  kind: "person" | "agent";
  level: string;
  account: string;
  off: boolean;
};

// A worker, which is the same thing as a headless (E3.3). worker is the name
// the machine gives it; role is the word the one that asked for it gave; by is
// the worker that asked for it, or the word user; started is the time in
// ISO 8601, UTC; tokens is the last count it reported, null until it reports
// one; where is the folder it was started in; what is what the one that asked
// for it said it is working on, the IDs of its block, or an empty text.
export type Worker = {
  worker: string;
  role: string;
  handler: string;
  by: string;
  started: string;
  tokens: number | null;
  where: string;
  what: string;
};

// A flag or a nudge on its way (E3.4). n counts up from 1 under each account;
// from is the worker that said it, the word user, or the word keel; to is a
// worker, a role, or the word person; at is the time in ISO 8601, UTC.
export type Saying = {
  n: number;
  kind: "flag" | "nudge";
  from: string;
  to: string;
  text: string;
  at: string;
};

// The creds of a build (E3.10): one file on the machine of the user, written
// by the user and readable by that user only. The web app never takes it.
export type Creds = {
  arch: string;
  stack: string;
  repo: string;
  log?: string;
  agents: {
    [role: string]: {
      user: string;
      password: string;
      archUser?: string;
      archPassword?: string;
    };
  };
};

// The nine settings the part of Keel on the machine of the user takes from
// its environment (E3.11), one field for each: KEEL_URL, KEEL_USER,
// KEEL_PASS_FILE, the path of the creds file, KEEL_HANDLERS, KEEL_HEADLESS,
// KEEL_SYSTEMD, KEEL_PIN and KEEL_PIN_BACK. A setting with no value of its own
// when it is not given may be left out.
export type LocalSettings = {
  url: string;
  user?: string;
  passFile?: string;
  creds?: string;
  handlers: string;
  headless?: string;
  systemd: "yes" | "no" | "auto";
  pin?: string;
  pinBack?: string;
};

// A level: the doors of Keel that a sign-in of that level may go through
// (E3.13). handler is the name of the handler document of the role whose
// permissions it holds, null for a level that is not a role. In spinUp and in
// nudge the word * stands for every role, and nudge may hold the word person.
// spinDownWhenNoneAlive is the role none of which may be alive for a sign-in
// of that level to go through the door of worker/kill without spinDown, or
// null (E4.3).
export type Level = {
  name: string;
  handler: string | null;
  spinUp: string[];
  spinUpOnlyWhenNoneAlive: boolean;
  spinDown: boolean;
  spinDownWhenNoneAlive: string | null;
  alive: boolean;
  nudge: string[];
  flag: boolean;
  said: boolean;
  start: boolean;
  stop: boolean;
  sheetNew: boolean;
  sheet: "none" | "tick" | "read" | "edit";
  sheetCommit: boolean;
  push: boolean;
  pin: boolean;
  pinBack: boolean;
  settings: boolean;
};

// A thing a role can be allowed to use, with its creds (E3.14).
export type Thing = { name: string; creds: string };

// A permission: one role and one thing (E3.14).
export type Permission = "no" | "yes" | "read" | "write";

// A flow, a saved set of permissions (E3.14): permissions keyed by role and
// then by thing, and machine keyed by role. models, keyed by role, is the text
// that names the model the headless of that role is started on (E6.8).
export type Flow = {
  name: string;
  levels: Level[];
  permissions: Record<string, Record<string, Permission>>;
  machine: Record<string, { on: boolean; settings: string }>;
  tasks: { role: string; task: string }[];
  models: Record<string, string>;
};

// The turn check list of one turn (E3.15): turn counts up from 1 under each
// account; block is the name the orch gives the block of that turn; ticked is
// the time of the tick in ISO 8601, UTC, and by the worker that ticked.
export type Sheet = {
  turn: number;
  block: string;
  tasks: {
    role: string;
    task: string;
    ticked: string | null;
    by: string | null;
  }[];
};

// The part of the manifold in Keel (E3.16): for each seam, whether Keel uses
// its own, or the one in the app it is plugged into, arch or helm.
export type Manifold = {
  app: "keel";
  seams: Record<string, { use: "own" | "plugged"; app: string | null }>;
};
