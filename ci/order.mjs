// The tests that `npm run ci` runs at a push, after gate: turn names the IDs of
// spec lines for test:turn, and section the numbers of sections for
// test:section. `node ci/order.mjs turn` or `node ci/order.mjs section` prints
// what it names. For now it names no test.
const order = { turn: [], section: [] };

console.log(order[process.argv[2]].join(" "));
