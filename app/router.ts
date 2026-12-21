// The router and the array: the runtime code that carries a flag or a nudge from one worker to another.
import type { Saying } from "./records.js";

// The array (E3.4): one Map from the name of an account to two lists, the
// sayings under that account that nobody has taken yet, and every saying that
// passed since the build was started. It is memory only: no worker and no
// saying carries the build, and an array that is thrown away loses no build.
export const sayings = new Map<
  string,
  { untaken: Saying[]; passed: Saying[] }
>();
