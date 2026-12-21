// The array (E3.4): one Map from the name of an account to two lists, the
// sayings under that account that nobody has taken yet, and every saying that
// passed since the build was started. It is memory only: no worker and no
// saying carries the build, and an array that is thrown away loses no build.
import type { Saying } from "./records.js";

export const sayings = new Map<
  string,
  { untaken: Saying[]; passed: Saying[] }
>();

// The router (E4.5, E4.6): it carries a saying from the one that said it to
// the one it is said to, and does nothing else with it: it reads no text and
// acts on none.

function lists(account: string): { untaken: Saying[]; passed: Saying[] } {
  let own = sayings.get(account);
  if (!own) {
    own = { untaken: [], passed: [] };
    sayings.set(account, own);
  }
  return own;
}

// A wait held open (E4.6): the account, the names a saying may be to for it,
// whether its call is still there, and how it is answered.
type Wait = {
  account: string;
  to: string[];
  there: () => boolean;
  answer: (taken: Saying[]) => void;
};
const waits: Wait[] = [];

// Takes out of the first list of an account the sayings to one of the names,
// oldest first.
function take(account: string, to: string[]): Saying[] {
  const own = lists(account);
  const taken = own.untaken.filter((saying) => to.includes(saying.to));
  own.untaken = own.untaken.filter((saying) => !to.includes(saying.to));
  return taken;
}

// Hands each wait of an account what is there for it now. A wait whose call
// has ended is let go and takes nothing.
function hand(account: string): void {
  for (const wait of [...waits]) {
    if (wait.account !== account) continue;
    if (!wait.there()) {
      waits.splice(waits.indexOf(wait), 1);
      continue;
    }
    const taken = take(account, wait.to);
    if (taken.length === 0) continue;
    waits.splice(waits.indexOf(wait), 1);
    wait.answer(taken);
  }
}

// Puts a saying in both lists of the account, with the next n and the time,
// and answers its n.
export function say(
  account: string,
  kind: Saying["kind"],
  from: string,
  to: string,
  text: string,
): number {
  const own = lists(account);
  const n = (own.passed.at(-1)?.n ?? 0) + 1;
  const saying = { n, kind, from, to, text, at: new Date().toISOString() };
  own.untaken.push(saying);
  own.passed.push(saying);
  hand(account);
  return n;
}

// Every saying of the account that passed with an n above the one given,
// taken or not.
export function said(account: string, after: number): Saying[] {
  return lists(account).passed.filter((saying) => saying.n > after);
}

// How many sayings of the account nobody has taken.
export function waiting(account: string): number {
  return lists(account).untaken.length;
}

// Empties the first list of the account, and the second one with it where
// both is true.
export function empty(account: string, both: boolean): void {
  const own = lists(account);
  own.untaken = [];
  if (both) own.passed = [];
}

// Answers at once the sayings there for one of the names, or holds the wait
// until one is said. Answers a function that lets the wait go.
export function wait(
  account: string,
  to: string[],
  there: () => boolean,
  answer: (taken: Saying[]) => void,
): () => void {
  const taken = take(account, to);
  if (taken.length > 0) {
    answer(taken);
    return () => undefined;
  }
  const held = { account, to, there, answer };
  waits.push(held);
  return () => {
    const at = waits.indexOf(held);
    if (at !== -1) waits.splice(at, 1);
  };
}
