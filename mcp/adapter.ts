// The MCP adapter (E7.2): a thin layer over the API that gives a headless the
// calls of the API as tools. It speaks MCP over stdio with the TypeScript SDK
// of MCP. Each tool is named keel_ and then the route, takes the fields of its
// route, makes that one call with KEEL_URL, and gives back the JSON of the
// answer, or the error text as it came. It holds the token of keel_login in
// memory and nothing else, and decides nothing: the level is enforced by the
// web app. keel_login takes no field: it reads the user name and the password
// of KEEL_ROLE from the lines the load of Reaching Keel reads, in
// $KEEL_HANDLERS/$KEEL_ROLE.md, and the worker name from KEEL_WORKER, and
// gives back the answer with the token taken out (the architect, 07:35 UTC
// 12-22, option 2). No tool takes or gives back a password or a token, and
// the adapter writes neither to any file or log.
import { readFileSync } from "node:fs";
import { request as http } from "node:http";
import { request as https } from "node:https";
import { join } from "node:path";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

// Each tool: its route, its method, and the fields of its route with their
// types (E4.1 to E4.18).
type Field = "string" | "number";
type Tool = {
  route: string;
  method: "GET" | "POST";
  fields: Record<string, Field>;
};
const tools: Record<string, Tool> = {
  keel_login: { route: "login", method: "POST", fields: {} },
  keel_say: {
    route: "say",
    method: "POST",
    fields: { kind: "string", to: "string", text: "string" },
  },
  keel_wait: { route: "wait", method: "GET", fields: {} },
  keel_workers: { route: "workers", method: "GET", fields: {} },
  keel_tokens: {
    route: "tokens",
    method: "POST",
    fields: { tokens: "number" },
  },
  keel_status: { route: "status", method: "GET", fields: {} },
  keel_said: { route: "said", method: "GET", fields: { after: "number" } },
  keel_worker_start: {
    route: "worker/start",
    method: "POST",
    fields: {
      role: "string",
      handler: "string",
      hydration: "string",
      what: "string",
    },
  },
  keel_worker_kill: {
    route: "worker/kill",
    method: "POST",
    fields: { worker: "string" },
  },
  keel_sheet_new: {
    route: "sheet/new",
    method: "POST",
    fields: { block: "string" },
  },
  keel_sheet_tick: {
    route: "sheet/tick",
    method: "POST",
    fields: { task: "string" },
  },
  keel_sheet: { route: "sheet", method: "GET", fields: { turn: "number" } },
  keel_sheet_commit: {
    route: "sheet/commit",
    method: "POST",
    fields: { turn: "number" },
  },
  keel_git_push: {
    route: "git/push",
    method: "POST",
    fields: { commit: "string" },
  },
  keel_git_pushed: {
    route: "git/pushed",
    method: "GET",
    fields: { commit: "string" },
  },
  keel_git_pin: {
    route: "git/pin",
    method: "POST",
    fields: { commit: "string" },
  },
  keel_git_pin_back: { route: "git/pin-back", method: "POST", fields: {} },
  keel_thing: { route: "thing", method: "GET", fields: { name: "string" } },
};

// The token of keel_login, in memory only.
let token: string | null = null;

// The user name and the password of KEEL_ROLE, read as the load of Reaching
// Keel reads them, at the call of keel_login only.
function creds(): { name: string; password: string } {
  const role = process.env.KEEL_ROLE ?? "";
  const file = join(process.env.KEEL_HANDLERS ?? "", `${role}.md`);
  let name = "";
  let password = "";
  for (const line of readFileSync(file, "utf8").split("\n")) {
    if (line.startsWith(`${role} user: `)) {
      name = line.slice(`${role} user: `.length);
    } else if (line.startsWith(`${role} password: `)) {
      password = line.slice(`${role} password: `.length);
    }
  }
  return { name, password };
}

// One call of the API: its status and the text of its answer. No time is set
// on it, as on the curl of the handlers: a wait is held until it is answered.
function send(
  method: "GET" | "POST",
  path: string,
  body: string | null,
): Promise<{ status: number; text: string }> {
  const url = new URL(`${process.env.KEEL_URL ?? ""}/api/${path}`);
  const headers: Record<string, string> = {};
  if (body !== null) headers["content-type"] = "application/json";
  if (token !== null) headers.authorization = `Bearer ${token}`;
  const open = url.protocol === "https:" ? https : http;
  return new Promise((done, fail) => {
    const asked = open(url, { method, headers }, (answer) => {
      const parts: Buffer[] = [];
      answer.on("data", (part: Buffer) => parts.push(part));
      answer.on("end", () =>
        done({
          status: answer.statusCode ?? 0,
          text: Buffer.concat(parts).toString("utf8"),
        }),
      );
      answer.on("error", fail);
    });
    asked.on("error", fail);
    asked.end(body ?? undefined);
  });
}

// A tool's one call, and what it gives back.
async function call(
  name: string,
  args: Record<string, unknown>,
): Promise<{ text: string; error: boolean }> {
  const tool = tools[name];
  if (!tool) return { text: `No tool named ${name}.`, error: true };
  const fields = Object.fromEntries(
    Object.keys(tool.fields)
      .filter((field) => args[field] !== undefined)
      .map((field) => [field, args[field]]),
  );
  let got: { status: number; text: string };
  try {
    if (name === "keel_login") {
      token = null;
      const { name: user, password } = creds();
      got = await send(
        "POST",
        tool.route,
        JSON.stringify({
          name: user,
          password,
          worker: process.env.KEEL_WORKER ?? "",
        }),
      );
    } else if (tool.method === "GET") {
      const query = new URLSearchParams(
        Object.entries(fields).map(([field, value]) => [field, String(value)]),
      ).toString();
      got = await send(
        "GET",
        query ? `${tool.route}?${query}` : tool.route,
        null,
      );
    } else {
      got = await send("POST", tool.route, JSON.stringify(fields));
    }
  } catch (error) {
    return { text: (error as Error).message, error: true };
  }
  let answer: unknown;
  try {
    answer = JSON.parse(got.text);
  } catch {
    return { text: got.text, error: got.status !== 200 };
  }
  if (got.status !== 200) {
    const said = (answer as { error?: unknown } | null)?.error;
    return { text: typeof said === "string" ? said : got.text, error: true };
  }
  if (name === "keel_login") {
    const { token: held, ...rest } = answer as { token?: unknown };
    if (typeof held === "string") token = held;
    return { text: JSON.stringify(rest), error: false };
  }
  return { text: JSON.stringify(answer), error: false };
}

const server = new Server(
  { name: "keel", version: "1" },
  { capabilities: { tools: {} } },
);
server.setRequestHandler(ListToolsRequestSchema, () => ({
  tools: Object.entries(tools).map(([name, tool]) => ({
    name,
    inputSchema: {
      type: "object" as const,
      properties: Object.fromEntries(
        Object.entries(tool.fields).map(([field, type]) => [field, { type }]),
      ),
    },
  })),
}));
server.setRequestHandler(CallToolRequestSchema, async (asked) => {
  const { text, error } = await call(
    asked.params.name,
    asked.params.arguments ?? {},
  );
  return { content: [{ type: "text" as const, text }], isError: error };
});
void server.connect(new StdioServerTransport());
