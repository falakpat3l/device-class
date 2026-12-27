// Checks the questions against the First Schedule of the Medical Devices Rules, 2017.
// Run: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const src = readFileSync(new URL('../docs/app.js', import.meta.url), 'utf8');
const walkCode = src.slice(src.indexOf('function walk(p)'), src.indexOf('// Remember the answers in browser history'));
const box = {};
vm.runInNewContext(`${src.slice(0, src.indexOf('var card ='))}\n${walkCode}\nout = {steps: steps, meaning: meaning, examples: examples, walk: walk, START: START};`, Object.assign(box, { out: null }));
const { steps, meaning, examples, walk, START } = box.out;

// Follow answers by the start of their text, so the test reads like the page.
function classOf(...answers) {
  const picks = [];
  let id = START;
  for (const text of answers) {
    const i = steps[id].a.findIndex((a) => a[0].startsWith(text));
    assert.notEqual(i, -1, `"${text}" is not an answer to "${steps[id].q}"`);
    picks.push(i);
    id = steps[id].a[i][1].go;
  }
  const w = walk(picks);
  assert.ok(w.result, `no result after ${answers.join(' > ')}`);
  return w.result.cls;
}
const device = ['Used on', 'No', 'No', 'No', 'No'];
const powered = [...device, 'Yes'];
const plain = [...device, 'No'];

test('every path ends in a class with a reason, and every question can be reached', () => {
  const seen = new Set();
  let ends = 0;
  (function go(id, picks) {
    assert.ok(steps[id], `missing question ${id}`);
    assert.ok(picks.length < 12, 'a path goes round in circles');
    seen.add(id);
    steps[id].a.forEach((a, i) => {
      if (a[1].go) return go(a[1].go, [...picks, i]);
      const r = walk([...picks, i]).result;
      assert.match(r.cls, /^[ABCD]$/);
      assert.ok(r.why && !/\.$/.test(r.why), `reason missing or ends in a full stop: ${r.why}`);
      ends += 1;
    });
  })(START, []);
  assert.deepEqual([...seen].sort(), Object.keys(steps).sort());
  assert.ok(ends > 80);
});

test('Part I: medicine, tissue, contraception, sterilising', () => {
  assert.equal(classOf('Used on', 'Yes'), 'D');
  assert.equal(classOf('Used on', 'Yes, but'), 'B');
  assert.equal(classOf('Used on', 'No', 'Yes, non-living'), 'A');
  assert.equal(classOf('Used on', 'No', 'No', 'Yes, implanted'), 'D');
  assert.equal(classOf('Used on', 'No', 'No', 'Yes, other'), 'C');
  assert.equal(classOf('Used on', 'No', 'No', 'No', 'Contact lens'), 'C');
  assert.equal(classOf('Used on', 'No', 'No', 'No', 'Disinfecting before'), 'B');
});

test('Part I: powered devices, where the stricter of two rules counts', () => {
  assert.equal(classOf(...powered, 'Yes, it is implanted'), 'D'); // pacemaker
  assert.equal(classOf(...powered, 'Yes, through surgery', 'Yes'), 'D');
  assert.equal(classOf(...powered, 'Yes, through surgery', 'No', 'Something else'), 'B'); // surgery raises A to B
  assert.equal(classOf(...powered, 'Yes, through surgery', 'No', 'Gives or', 'Yes'), 'C'); // the energy rule is stricter
  assert.equal(classOf(...powered, 'Yes, through a natural', 'More than 30 days, anywhere', 'Diagnoses', 'Other'), 'C');
  assert.equal(classOf(...powered, 'No', 'Diagnoses', 'Only lights'), 'A');
  assert.equal(classOf(...powered, 'No', 'Diagnoses', 'Uses X-rays'), 'C');
});

test('Part I: devices without power', () => {
  assert.equal(classOf(...plain, 'Through surgery', 'Up to 30 days', 'Is absorbed'), 'D');
  assert.equal(classOf(...plain, 'Through surgery', 'Up to 30 days', 'Gives medicines'), 'C');
  assert.equal(classOf(...plain, 'Through surgery', 'Under 60', 'Reusable'), 'A');
  assert.equal(classOf(...plain, 'Through surgery', 'Under 60', 'Made to connect', 'Class C'), 'C');
  assert.equal(classOf(...plain, 'Through surgery', 'More than 30', 'Breast'), 'D');
  assert.equal(classOf(...plain, 'Through surgery', 'More than 30', 'Placed in the teeth'), 'B');
  assert.equal(classOf(...plain, 'Through a natural', 'Yes'), 'B');
  assert.equal(classOf(...plain, 'Through a natural', 'No', 'Under 60', 'Yes'), 'B');
  assert.equal(classOf(...plain, 'Through a natural', 'No', 'Under 60', 'No'), 'A');
  assert.equal(classOf(...plain, 'No', 'Touches injured', 'Shallow'), 'A');
  assert.equal(classOf(...plain, 'No', 'Touches injured', 'Deep'), 'C');
  assert.equal(classOf(...plain, 'No', 'Stores or', 'A blood bag'), 'C');
  assert.equal(classOf(...plain, 'No', 'Stores or', 'Carries blood'), 'B');
  assert.equal(classOf(...plain, 'No', 'Stores or', 'Only carries'), 'A');
});

test('Part II: lab tests', () => {
  assert.equal(classOf('A lab test', 'Checking blood'), 'D');
  assert.equal(classOf('A lab test', 'Blood groups', 'ABO'), 'D');
  assert.equal(classOf('A lab test', 'Something else', 'Staff beside'), 'C');
  assert.equal(classOf('A lab test', 'Something else', 'A laboratory', 'A lab instrument'), 'A');
  assert.equal(classOf('A lab test', 'Something else', 'A laboratory', 'A test kit'), 'B');
});

test('the examples lead to the expected class', () => {
  const got = Object.fromEntries(Array.from(examples, (e) => [e[0], walk(e[1]).result.cls]));
  assert.deepEqual(got, { 'Blood pressure monitor': 'B', Pacemaker: 'D', 'Drug-coated stent': 'D', 'Insulin pump': 'C', 'Simple bandage': 'A', 'Home pregnancy test': 'B' });
});

test('Class A says when registration is enough', () => {
  assert.match(meaning.A[2], /register it on CDSCO's online portal/);
  for (const c of 'ABCD') assert.equal(meaning[c].length, 4);
});
