// The API the workers reach: every route under /keel/api/. app/server.ts hands
// each request under that path to api(). Every answer that is not 200 has the
// body { "error": string } (E4.1). Nothing here writes a password, a token or
// the body of a call to a log.
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { join } from "node:path";
import {
  checked,
  dataFolder,
  hashed,
  keepSignIns,
  nameRule,
  passwordRule,
  signIns,
} from "./accounts.js";
import type {
  Flow,
  Level,
  Permission,
  Sheet,
  SignIn,
  Worker,
} from "./records.js";
import { empty, said, say, wait, waiting } from "./router.js";
import {
  type AccountSettings,
  keepSettingsOf,
  settingsOf,
} from "./settings.js";

// The full git commit Keel was built from: `npm run build` writes it to dist/commit.
const commit = readFileSync(join(__dirname, "..", "commit"), "utf8").trim();

// A refusal: the status of the answer and the text of its error.
class Refused extends Error {
  constructor(
    readonly status: number,
    text: string,
  ) {
    super(text);
  }
}
function refuse(status: number, text: string): never {
  throw new Refused(status, text);
}

const noMachine =
  "No machine is connected. Start the part of Keel on the machine first.";
const notThisDoor = "Your level may not do this.";

// The sign-ins given a token (E4.1): a token made at random, to the name of
// the sign-in and, for an agent, the worker it was spun up as. Memory only.
const tokens = new Map<string, { name: string; worker: string | null }>();

// The caller of a route, read on every call: the sign-in as it is at that
// moment, the settings of its account, the flow in force and its level there.
type Caller = {
  token: string;
  signIn: SignIn;
  account: string;
  worker: string | null;
  as: string;
  settings: AccountSettings;
  flow: Flow;
  level: Level | undefined;
};

type Call = {
  req: IncomingMessage;
  res: ServerResponse;
  query: URLSearchParams;
  body: Record<string, unknown>;
  caller: Caller;
};

// What a held route answers: it writes its answer itself.
const held = Symbol("held");

// A route: its method, and either open, for the two routes that take no
// token (version and login), or run, with its door: what the level of the
// caller must hold, or none where any sign-in may call it.
type Route = { method: "GET" | "POST" } & (
  | { open: (body: Record<string, unknown>) => unknown }
  | {
      door?: (level: Level, caller: Caller) => boolean;
      run: (call: Call) => unknown;
    }
);

// The machine of each account (E4.1): the stream its part holds open.
const machines = new Map<string, ServerResponse>();

// The orders sent down a stream and not yet replied to, by their ask.
type Reply = Record<string, unknown> & { ok?: unknown; error?: unknown };
const orders = new Map<
  number,
  { account: string; onReply: (reply: Reply) => void }
>();
let ask = 0;

// Sends the machine of the account an order, one event with its name and one
// line of JSON that holds ask, and answers its reply.
function order(
  account: string,
  name: string,
  fields: Record<string, unknown>,
): Promise<Reply> {
  const stream = machines.get(account);
  if (!stream) refuse(409, noMachine);
  ask += 1;
  const n = ask;
  return new Promise((done) => {
    orders.set(n, { account, onReply: done });
    stream.write(
      `event: ${name}\ndata: ${JSON.stringify({ ...fields, ask: n })}\n\n`,
    );
  });
}

// The reply of an order with ok true, or 502 with its error text.
async function replied(
  account: string,
  name: string,
  fields: Record<string, unknown>,
): Promise<Reply> {
  const reply = await order(account, name, fields);
  if (reply.ok !== true) refuse(502, String(reply.error ?? ""));
  return reply;
}

// The headless of the machine of the account that are alive at this moment,
// from the event list. With no machine connected: none, or 409 where the
// route needs the machine.
async function alive(account: string, needed: boolean): Promise<Worker[]> {
  if (!machines.has(account)) {
    if (needed) refuse(409, noMachine);
    return [];
  }
  const reply = await replied(account, "list", {});
  return Array.isArray(reply.workers) ? (reply.workers as Worker[]) : [];
}

// The roles of a flow: the levels that have a handler (E3.14).
const roles = (flow: Flow): string[] =>
  flow.levels.filter((level) => level.handler !== null).map(({ name }) => name);

// Whether a list of spinUp or of nudge holds a role: by its name, or by the
// word *, which stands for every role.
const holds = (list: string[], role: string, flow: Flow): boolean =>
  list.includes(role) || (list.includes("*") && roles(flow).includes(role));

const text = (value: unknown): value is string => typeof value === "string";

// The model of a role in a flow (E6.8): its text in the models of the flow,
// or null where the flow has none for it, and the command of the user decides.
const modelOf = (flow: Flow, role: string): string | null =>
  Object.hasOwn(flow.models, role) && flow.models[role] !== ""
    ? flow.models[role]
    : null;

const full = /^([0-9a-f]{40}|[0-9a-f]{64})$/;

// The turn check lists of each account (E3.15, E4.17), in memory until they
// are committed.
const sheets = new Map<string, Sheet[]>();
const sheetsOf = (account: string): Sheet[] => {
  const own = sheets.get(account) ?? [];
  sheets.set(account, own);
  return own;
};
const sheetOf = (account: string, turn: number): Sheet =>
  sheetsOf(account).find((sheet) => sheet.turn === turn) ??
  refuse(404, "No sheet of that turn.");

// The last answer of a push of each commit, for each account (E4.18).
type Pushed = { accepted: boolean; output: string };
const pushes = new Map<string, Map<string, Pushed>>();

// The creds of a thing of the account, or an empty text.
const credsOf = (caller: Caller, name: string): string =>
  caller.settings.things.find((thing) => thing.name === name)?.creds ?? "";

// What the machine answers to pin and pinback (E4.18, E5.8): whether the
// command exited 0, and what it printed; or 502 with the error text where it
// did not run it.
async function ran(
  account: string,
  name: string,
  fields: Record<string, unknown>,
): Promise<{ ok: boolean; output: string }> {
  const reply = await order(account, name, fields);
  if (!text(reply.output)) refuse(502, String(reply.error ?? ""));
  return { ok: reply.ok === true, output: reply.output };
}

// The settings of the account, written back after a change.
const keep = (caller: Caller): void =>
  keepSettingsOf(dataFolder(), caller.account, caller.settings);

const routes = new Map<string, Route>([
  ["/keel/api/version", { method: "GET", open: () => ({ commit }) }],
  ["/keel/api/login", { method: "POST", open: (body) => login(body) }],
  [
    "/keel/api/logout",
    {
      method: "POST",
      run: ({ caller }) => {
        tokens.delete(caller.token);
        return { ok: true };
      },
    },
  ],
  [
    "/keel/api/local/stream",
    {
      method: "GET",
      door: (_level, caller) => caller.signIn.level === "owner",
      run: ({ res, caller }) => {
        res.writeHead(200, { "content-type": "text/event-stream" });
        res.flushHeaders();
        const before = machines.get(caller.account);
        machines.set(caller.account, res);
        before?.end();
        res.on("close", () => {
          if (machines.get(caller.account) === res) {
            machines.delete(caller.account);
          }
        });
        return held;
      },
    },
  ],
  [
    "/keel/api/local/reply",
    {
      method: "POST",
      door: (_level, caller) => caller.signIn.level === "owner",
      run: ({ body, caller }) => {
        const waited = orders.get(body.ask as number);
        if (waited && waited.account === caller.account) {
          orders.delete(body.ask as number);
          waited.onReply(body);
        }
        return { ok: true };
      },
    },
  ],
  [
    "/keel/api/worker/start",
    {
      method: "POST",
      run: async ({ body, caller }) => {
        const { role, handler, hydration } = body;
        if (!text(role) || !text(handler) || !text(hydration)) {
          refuse(400, "Send role, handler and hydration.");
        }
        const level = caller.level;
        if (!level || !holds(level.spinUp, role, caller.flow)) {
          refuse(403, `Your level may not spin up ${role}.`);
        }
        if (!machines.has(caller.account)) refuse(409, noMachine);
        if (level.spinUpOnlyWhenNoneAlive) {
          const workers = await alive(caller.account, true);
          if (workers.some((worker) => worker.role === role)) {
            refuse(
              403,
              `Your level may spin up ${role} only when none is alive.`,
            );
          }
        }
        const reply = await replied(caller.account, "start", {
          role,
          handler,
          hydration,
          what: text(body.what) ? body.what : "",
          by: caller.as,
          machine: caller.flow.machine[role] ?? null,
          model: modelOf(caller.flow, role),
        });
        if (!text(reply.worker)) refuse(502, String(reply.error ?? ""));
        return { worker: reply.worker };
      },
    },
  ],
  [
    "/keel/api/worker/kill",
    {
      method: "POST",
      door: (level) => level.spinDown || !!level.spinDownWhenNoneAlive,
      run: async ({ body, caller }) => {
        if (!text(body.worker)) refuse(400, "Send worker.");
        const level = caller.level as Level;
        if (!level.spinDown) {
          const workers = await alive(caller.account, true);
          if (
            workers.some(({ role }) => role === level.spinDownWhenNoneAlive)
          ) {
            refuse(403, "An orch is alive: the orch spins down.");
          }
        }
        await replied(caller.account, "kill", {
          worker: body.worker,
          by: caller.as,
        });
        return { killed: true };
      },
    },
  ],
  [
    "/keel/api/workers",
    {
      method: "GET",
      door: (level) => level.alive,
      run: async ({ caller }) => ({
        workers: await alive(caller.account, true),
      }),
    },
  ],
  [
    "/keel/api/say",
    {
      method: "POST",
      run: async ({ body, caller }) => {
        const { kind, to } = body;
        if (!text(kind) || !text(to) || !text(body.text)) {
          refuse(400, "Send kind, to and text.");
        }
        if (kind !== "flag" && kind !== "nudge") {
          refuse(400, "kind is flag or nudge.");
        }
        const level = caller.level;
        let goes = false;
        if (level && kind === "flag") goes = level.flag;
        if (level && kind === "nudge") {
          if (to === "person") goes = level.nudge.includes("person");
          else if (holds(level.nudge, to, caller.flow)) goes = true;
          else {
            const workers = await alive(caller.account, false);
            const worker = workers.find(({ worker }) => worker === to);
            goes = !!worker && holds(level.nudge, worker.role, caller.flow);
          }
        }
        if (!goes) refuse(403, `Your level may not say this to ${to}.`);
        return { n: say(caller.account, kind, caller.as, to, body.text) };
      },
    },
  ],
  [
    "/keel/api/said",
    {
      method: "GET",
      door: (level) => level.said,
      run: ({ query, caller }) => {
        const after = Number(query.get("after") ?? 0);
        return {
          sayings: said(caller.account, Number.isFinite(after) ? after : 0),
        };
      },
    },
  ],
  [
    "/keel/api/wait",
    {
      method: "GET",
      run: ({ req, res, caller }) => {
        const to = [caller.signIn.level];
        if (caller.worker !== null) to.push(caller.worker);
        if (caller.signIn.kind === "person") to.push("person");
        const letGo = wait(
          caller.account,
          to,
          () => !res.destroyed && !req.socket.destroyed,
          (taken) => answer(res, 200, { sayings: taken }),
        );
        res.on("close", letGo);
        return held;
      },
    },
  ],
  [
    "/keel/api/tokens",
    {
      method: "POST",
      run: async ({ body, caller }) => {
        if (typeof body.tokens !== "number" || !Number.isFinite(body.tokens)) {
          refuse(400, "Send tokens.");
        }
        await replied(caller.account, "tokens", {
          worker: caller.as,
          tokens: body.tokens,
        });
        return { ok: true };
      },
    },
  ],
  [
    "/keel/api/status",
    {
      method: "GET",
      door: (level) => level.alive,
      run: async ({ caller }) => {
        const connected = machines.has(caller.account);
        return {
          connected,
          workers: connected ? await alive(caller.account, true) : [],
          waiting: waiting(caller.account),
          turn: sheetsOf(caller.account).at(-1)?.turn ?? 0,
        };
      },
    },
  ],
  [
    "/keel/api/build/start",
    {
      method: "POST",
      door: (level) => level.start,
      run: async ({ caller }) => {
        if (!machines.has(caller.account)) refuse(409, noMachine);
        empty(caller.account, true);
        const reply = await replied(caller.account, "begin", {
          machine: caller.flow.machine.orch ?? null,
          model: modelOf(caller.flow, "orch"),
        });
        return { worker: String(reply.worker) };
      },
    },
  ],
  [
    "/keel/api/build/stop",
    {
      method: "POST",
      door: (level) => level.stop,
      run: async ({ body, caller }) => {
        if (typeof body.now !== "boolean") refuse(400, "Send now.");
        if (!body.now) {
          return { n: say(caller.account, "flag", caller.as, "orch", "stop") };
        }
        const reply = order(caller.account, "killall", {});
        empty(caller.account, false);
        const killed = await reply;
        if (killed.ok !== true) refuse(502, String(killed.error ?? ""));
        return { killed: Array.isArray(killed.killed) ? killed.killed : [] };
      },
    },
  ],
  [
    "/keel/api/settings",
    {
      method: "GET",
      door: (level) => level.settings,
      run: ({ caller }) => ({
        signIns: signIns(dataFolder())
          .filter(({ account }) => account === caller.account)
          .map(({ name, kind, level, account, off }) => ({
            name,
            kind,
            level,
            account,
            off,
          })),
        flows: caller.settings.flows,
        use: caller.settings.flow,
        things: caller.settings.things.map(({ name }) => name),
        git: caller.settings.git,
        manifold: caller.settings.manifold,
        testsFirst: caller.settings.testsFirst,
      }),
    },
  ],
  [
    "/keel/api/settings/signin",
    {
      method: "POST",
      door: (level) => level.settings,
      run: ({ body, caller }) => {
        const { name, kind, level, password } = body;
        if (
          !text(name) ||
          !text(level) ||
          (kind !== "agent" && kind !== "person")
        ) {
          refuse(400, "Send name, kind and level.");
        }
        if (kind === "agent" && !text(password)) {
          refuse(400, "Send the password of the agent.");
        }
        const folder = dataFolder();
        const all = signIns(folder);
        const found = all.find((one) => one.name === name);
        const taken = `The name ${name} is taken.`;
        if (kind === "person") {
          if (!found) refuse(404, `No account named ${name}.`);
          const free =
            found.kind === "person" &&
            name !== caller.account &&
            (found.account === name || found.account === caller.account);
          if (!free) refuse(409, taken);
        } else if (
          found &&
          !(found.kind === "agent" && found.account === caller.account)
        ) {
          refuse(409, taken);
        }
        if (!caller.flow.levels.some((one) => one.name === level)) {
          refuse(400, `No level named ${level}.`);
        }
        if (kind === "person" && found) {
          found.account = caller.account;
          found.level = level;
        } else {
          const broken = nameRule(name) ?? passwordRule(password as string);
          if (broken !== null) refuse(400, broken);
          const keys = hashed(password as string);
          if (found) Object.assign(found, { level }, keys);
          else {
            all.push({
              name,
              kind: "agent",
              level,
              account: caller.account,
              off: false,
              ...keys,
            });
          }
        }
        keepSignIns(folder, all);
        return { ok: true };
      },
    },
  ],
  [
    "/keel/api/settings/cancel",
    {
      method: "POST",
      door: (level) => level.settings,
      run: ({ body, caller }) => {
        const { name, off } = body;
        if (!text(name) || typeof off !== "boolean") {
          refuse(400, "Send name and off.");
        }
        const folder = dataFolder();
        const all = signIns(folder);
        const found = all.find(
          (one) => one.name === name && one.account === caller.account,
        );
        if (!found || name === caller.account) {
          refuse(404, `No sign-in named ${name} under your account.`);
        }
        found.off = off;
        keepSignIns(folder, all);
        return { ok: true };
      },
    },
  ],
  [
    "/keel/api/settings/flow",
    {
      method: "POST",
      door: (level) => level.settings,
      run: ({ body, caller }) => {
        const flow = body as Flow;
        if (
          !text(flow.name) ||
          flow.name === "" ||
          !Array.isArray(flow.levels) ||
          typeof flow.permissions !== "object" ||
          flow.permissions === null ||
          typeof flow.machine !== "object" ||
          flow.machine === null ||
          !Array.isArray(flow.tasks) ||
          typeof flow.models !== "object" ||
          flow.models === null ||
          !Object.values(flow.models).every(text)
        ) {
          refuse(400, "Send a flow.");
        }
        const { name, levels, permissions, machine, tasks, models } = flow;
        const flows = caller.settings.flows.filter((one) => one.name !== name);
        flows.push({ name, levels, permissions, machine, tasks, models });
        caller.settings.flows = flows;
        keep(caller);
        return { ok: true };
      },
    },
  ],
  [
    "/keel/api/settings/use",
    {
      method: "POST",
      door: (level) => level.settings,
      run: ({ body, caller }) => {
        if (!caller.settings.flows.some((flow) => flow.name === body.name)) {
          refuse(404, `No flow named ${String(body.name)}.`);
        }
        caller.settings.flow = body.name as string;
        keep(caller);
        return { ok: true };
      },
    },
  ],
  [
    "/keel/api/settings/thing",
    {
      method: "POST",
      door: (level) => level.settings,
      run: ({ body, caller }) => {
        const { name, creds } = body;
        if (!text(name) || name === "" || !text(creds)) {
          refuse(400, "Send name and creds.");
        }
        const things = caller.settings.things;
        const found = things.find((thing) => thing.name === name);
        if (found) found.creds = creds;
        else things.push({ name, creds });
        keep(caller);
        return { ok: true };
      },
    },
  ],
  [
    "/keel/api/settings/git",
    {
      method: "POST",
      door: (level) => level.settings,
      run: ({ body, caller }) => {
        const { remote, branch } = body;
        if (!text(remote) || !text(branch)) {
          refuse(400, "Send remote and branch.");
        }
        caller.settings.git = { remote, branch };
        keep(caller);
        return { ok: true };
      },
    },
  ],
  [
    "/keel/api/settings/tests-first",
    {
      method: "POST",
      door: (level) => level.settings,
      run: ({ body, caller }) => {
        if (typeof body.on !== "boolean") refuse(400, "Send on.");
        caller.settings.testsFirst = body.on;
        keep(caller);
        return { ok: true };
      },
    },
  ],
  [
    "/keel/api/settings/manifold",
    {
      method: "POST",
      door: (level) => level.settings,
      run: ({ body, caller }) => {
        const { seam, use, app } = body;
        const seams = caller.settings.manifold.seams;
        if (!text(seam) || !Object.hasOwn(seams, seam)) {
          refuse(400, `No seam named ${String(seam)}.`);
        }
        if (use !== "own" && use !== "plugged") {
          refuse(400, "use is own or plugged.");
        }
        if (use === "plugged" && (seam === "handlers" || seam === "build")) {
          refuse(400, "That seam is always own.");
        }
        if (use === "plugged" && app !== "arch" && app !== "helm") {
          refuse(400, "app is arch or helm.");
        }
        seams[seam] = { use, app: use === "own" ? null : (app as string) };
        keep(caller);
        return { ok: true };
      },
    },
  ],
  [
    "/keel/api/thing",
    {
      method: "GET",
      run: ({ query, caller }) => {
        const name = query.get("name") ?? "";
        const thing = caller.settings.things.find((one) => one.name === name);
        if (!thing) refuse(404, `No thing named ${name}.`);
        const permission: Permission | undefined =
          caller.flow.permissions[caller.signIn.level]?.[name];
        if (
          permission !== "yes" &&
          permission !== "read" &&
          permission !== "write"
        ) {
          refuse(403, `Your level may not use ${name}.`);
        }
        return { name, creds: thing.creds, permission };
      },
    },
  ],
  [
    "/keel/api/sheet/new",
    {
      method: "POST",
      door: (level) => level.sheetNew,
      run: ({ body, caller }) => {
        if (!text(body.block)) refuse(400, "Send block.");
        const own = sheetsOf(caller.account);
        const sheet: Sheet = {
          turn: (own.at(-1)?.turn ?? 0) + 1,
          block: body.block,
          tasks: caller.flow.tasks.map(({ role, task }) => ({
            role,
            task,
            ticked: null,
            by: null,
          })),
        };
        own.push(sheet);
        return sheet;
      },
    },
  ],
  [
    "/keel/api/sheet/tick",
    {
      method: "POST",
      door: (level) => level.sheet === "tick",
      run: ({ body, caller }) => {
        const newest = sheetsOf(caller.account).at(-1);
        const named =
          newest?.tasks.filter((one) => one.task === body.task) ?? [];
        if (named.length === 0)
          refuse(400, "No task of that name on this sheet.");
        const mine = named.find((one) => one.role === caller.signIn.level);
        if (!mine) refuse(403, "That task is not of your role.");
        if (mine.ticked === null) {
          mine.ticked = new Date().toISOString();
          mine.by = caller.as;
        }
        return { ok: true };
      },
    },
  ],
  [
    "/keel/api/sheet",
    {
      method: "GET",
      door: (level) => level.sheet !== "none",
      run: ({ query, caller }) => {
        const turn = query.get("turn");
        const sheet =
          turn === null
            ? (sheetsOf(caller.account).at(-1) ?? refuse(404, "No sheet yet."))
            : sheetOf(caller.account, Number(turn));
        if (caller.level?.sheet !== "tick") return sheet;
        return {
          ...sheet,
          tasks: sheet.tasks.filter(({ role }) => role === caller.signIn.level),
        };
      },
    },
  ],
  [
    "/keel/api/sheet/edit",
    {
      method: "POST",
      door: (level) => level.sheet === "edit",
      run: ({ body, caller }) => {
        const { turn, block, tasks } = body;
        const task = (one: unknown): boolean => {
          const { role, task, ticked, by } = one as Record<string, unknown>;
          return (
            text(role) &&
            text(task) &&
            (ticked === null || text(ticked)) &&
            (by === null || text(by))
          );
        };
        if (
          typeof turn !== "number" ||
          !text(block) ||
          !Array.isArray(tasks) ||
          !tasks.every(task)
        ) {
          refuse(400, "Send a sheet.");
        }
        const own = sheetsOf(caller.account);
        const at = own.indexOf(sheetOf(caller.account, turn));
        own[at] = {
          turn,
          block,
          tasks: (tasks as Sheet["tasks"]).map(
            ({ role, task, ticked, by }) => ({
              role,
              task,
              ticked,
              by,
            }),
          ),
        };
        return { ok: true };
      },
    },
  ],
  [
    "/keel/api/sheet/commit",
    {
      method: "POST",
      door: (level) => level.sheetCommit,
      run: async ({ body, caller }) => {
        if (typeof body.turn !== "number") refuse(400, "Send turn.");
        const sheet = sheetOf(caller.account, body.turn);
        const reply = await replied(caller.account, "sheet", {
          sheet,
          remote: caller.settings.git.remote,
          branch: caller.settings.git.branch,
        });
        return { commit: String(reply.commit), pushed: reply.pushed === true };
      },
    },
  ],
  [
    "/keel/api/git/push",
    {
      method: "POST",
      door: (level) => level.push,
      run: async ({ body, caller }) => {
        if (!text(body.commit) || !full.test(body.commit)) {
          refuse(400, "Send the full commit.");
        }
        const { remote, branch } = caller.settings.git;
        if (remote === "" || branch === "") {
          refuse(409, "Name the remote and the branch in settings first.");
        }
        const reply = await replied(caller.account, "push", {
          commit: body.commit,
          remote,
          branch,
          testsFirst: caller.settings.testsFirst,
        });
        const answered = {
          accepted: reply.accepted === true,
          output: String(reply.output ?? ""),
        };
        const own = pushes.get(caller.account) ?? new Map<string, Pushed>();
        own.set(body.commit, answered);
        pushes.set(caller.account, own);
        return answered;
      },
    },
  ],
  [
    "/keel/api/git/pushed",
    {
      method: "GET",
      run: ({ query, caller }) =>
        pushes.get(caller.account)?.get(query.get("commit") ?? "") ??
        refuse(404, "No push of that commit."),
    },
  ],
  [
    "/keel/api/git/pin",
    {
      method: "POST",
      door: (level) => level.pin,
      run: ({ body, caller }) => {
        if (!text(body.commit) || !full.test(body.commit)) {
          refuse(400, "Send the full commit.");
        }
        return ran(caller.account, "pin", {
          commit: body.commit,
          creds: credsOf(caller, "live-host"),
        });
      },
    },
  ],
  [
    "/keel/api/git/pin-back",
    {
      method: "POST",
      door: (level) => level.pinBack,
      run: ({ caller }) =>
        ran(caller.account, "pinback", { creds: credsOf(caller, "live-host") }),
    },
  ],
  [
    "/keel/api/manifold",
    {
      method: "GET",
      run: ({ caller }) => caller.settings.manifold,
    },
  ],
]);

function answer(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
}

// The body of a call, as JSON; one that is not a JSON object counts as {}.
async function bodyOf(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  try {
    const body: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    return typeof body === "object" && body !== null && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

// The settings of the account a sign-in is under, the flow in force there and
// the level of the sign-in in it. A role whose permission on keel is no in
// that flow is refused (E4.1).
function inForce(signIn: SignIn): {
  settings: AccountSettings;
  flow: Flow;
  level: Level | undefined;
} {
  const settings = settingsOf(dataFolder(), signIn.account);
  const flow = settings?.flows.find((one) => one.name === settings.flow);
  if (!settings || !flow) refuse(403, notThisDoor);
  if (flow.permissions[signIn.level]?.keel === "no") {
    refuse(403, "Your level may not use keel.");
  }
  const level = flow.levels.find((one) => one.name === signIn.level);
  return { settings, flow, level };
}

// The sign-in (E4.1, E4.14): a token for a name and its password, and for an
// agent the name of a living worker spun up as its level.
async function login(body: Record<string, unknown>): Promise<unknown> {
  const wrong = "Check the user name and the password.";
  const { name, password, worker } = body;
  if (!text(name) || !text(password)) refuse(401, wrong);
  const found = checked(dataFolder(), name, password);
  if (!found || found.off) refuse(401, wrong);
  inForce(found);
  let spunUp: string | null = null;
  if (found.kind === "agent") {
    if (!text(worker)) {
      refuse(400, "Send the name of the worker you were spun up as.");
    }
    const living = (await alive(found.account, false)).find(
      (one) => one.worker === worker,
    );
    if (!living) refuse(403, `No living worker named ${worker}.`);
    if (living.role !== found.level) {
      const caught = `These creds are of the level ${found.level}, and ${worker} was spun up as ${living.role}.`;
      say(found.account, "flag", "keel", "orch", caught);
      refuse(403, caught);
    }
    spunUp = worker;
  }
  const token = randomBytes(32).toString("base64url");
  tokens.set(token, { name, worker: spunUp });
  return { token, level: found.level };
}

// The caller of a call, checked on every call: the token Keel gave, its
// sign-in as it is now and not cancelled, and its level in the flow in force.
function callerOf(req: IncomingMessage): Caller {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const given = tokens.get(token);
  const signIn = given
    ? signIns(dataFolder()).find((one) => one.name === given.name)
    : undefined;
  if (!given || !signIn || signIn.off) {
    tokens.delete(token);
    refuse(401, "Sign in.");
  }
  const { settings, flow, level } = inForce(signIn);
  return {
    token,
    signIn,
    account: signIn.account,
    worker: given.worker,
    as: given.worker ?? "user",
    settings,
    flow,
    level,
  };
}

async function handle(
  req: IncomingMessage,
  res: ServerResponse,
  path: string,
): Promise<void> {
  const route = routes.get(path);
  if (!route || req.method !== route.method) refuse(404, "Not found.");
  const post = route.method === "POST";
  if ("open" in route) {
    answer(res, 200, await route.open(post ? await bodyOf(req) : {}));
    return;
  }
  const query = new URL(req.url ?? "", "http://keel").searchParams;
  const caller = callerOf(req);
  if (route.door && !(caller.level && route.door(caller.level, caller))) {
    refuse(403, notThisDoor);
  }
  const body = post ? await bodyOf(req) : {};
  const result = await route.run({ req, res, query, body, caller });
  if (result !== held) answer(res, 200, result);
}

export function api(
  req: IncomingMessage,
  res: ServerResponse,
  path: string,
): void {
  handle(req, res, path).catch((error: unknown) => {
    if (res.headersSent) return;
    if (error instanceof Refused)
      answer(res, error.status, { error: error.message });
    else answer(res, 500, { error: (error as Error).message });
  });
}
