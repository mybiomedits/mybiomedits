/* Developer check: node tests/check_trigger.js */
const D = require('../assets/dsp.js'), assert = require('assert');
// Runs a trigger over y and returns the rows where it fired. NaN = missing value.
function run(y, o) { const t = D.trigger(), at = []; Object.assign(t, { post: 0 }, o); t.arm(0); y.forEach((v, i) => { const p = t.at; t.push(i, v); if (t.at !== p) at.push(t.at); }); return { t, at }; }
const saw = Array.from({ length: 40 }, (_, i) => i % 10);
assert.deepStrictEqual(run(saw, { level: 5 }).at, [5, 15, 25, 35]);
assert.deepStrictEqual(run(saw, { level: 5, edge: 'falling' }).at, [10, 20, 30]);
assert.deepStrictEqual(run(saw, { level: 5, edge: 'either' }).at.slice(0, 4), [5, 10, 15, 20]);
assert.deepStrictEqual(run([5, 6, 7], { level: 5 }).at, []); // starts above: needs a crossing
assert.deepStrictEqual(run([0, NaN, undefined, 9], { level: 5 }).at, [3]); // missing values are skipped
// hysteresis: noise around the level does not fire again
const noisy = [0, 6, 4, 6, 4, 6, 0, 6];
assert.deepStrictEqual(run(noisy, { level: 5 }).at, [1, 3, 5, 7]);
assert.deepStrictEqual(run(noisy, { level: 5, hyst: 3 }).at, [1, 7]);
// a sweep is complete only after post rows; crossings before that are ignored
let r = run(saw, { level: 5, post: 12 }); assert.deepStrictEqual(r.at, [5, 25]); assert.strictEqual(r.t.shown, 25);
r = run(saw, { level: 5, post: 12, single: true }); assert.deepStrictEqual(r.at, [5]); assert.strictEqual(r.t.phase, 'stopped'); assert.strictEqual(r.t.shown, 5);
r = run(saw.slice(0, 10), { level: 5, post: 12 }); assert.strictEqual(r.t.phase, 'fired'); assert.strictEqual(r.t.shown, -1);
r = run(saw, { level: NaN }); assert.deepStrictEqual(r.at, []);
console.log('trigger: all checks passed');
