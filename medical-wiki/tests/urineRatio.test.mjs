import test from 'node:test';
import assert from 'node:assert/strict';
import { urineRatio } from '../src/components/ClinicalCalc/urineRatio.mjs';

for (const [kind, value, unit, cr, text, group] of [
  ['UACR', '29.99999', 'mg/L', '100', '29.9999', 'A1'],
  ['UACR', '30', 'mg/L', '100', '30', 'A2'],
  ['UACR', '1.5', 'mg/dL', '50', '30', 'A2'],
  ['UACR', '299.999', 'mg/L', '100', '299.999', 'A2'],
  ['UACR', '30', 'mg/dL', '100', '300', 'A3'],
  ['UPCR', '0', 'mg/dL', '50', '0', 'A1'],
  ['UPCR', '0.001', 'mg/dL', '100', '<0.0001', 'A1'],
  ['UPCR', '14.999', 'mg/dL', '100', '0.1499', 'A1'],
  ['UPCR', '0.03', 'mg/dL', '0.2', '0.15', 'A2'],
  ['UPCR', '49.999', 'mg/dL', '100', '0.4999', 'A2'],
  ['UPCR', '25', 'mg/dL', '50', '0.5', 'A3'],
]) {
  test([kind, value, unit, cr].join(' '), () => {
    assert.deepEqual(urineRatio(kind, value, unit, cr), { text, group });
  });
}

test('Reject invalid units, incomplete values and nonpositive Cr', () => {
  for (const invalid of ['', ' ', '-1', '1e3', 'NaN', 'Infinity', '<5', '1.', '2mg']) {
    assert.equal(urineRatio('UACR', invalid, 'mg/L', '100'), null);
    assert.equal(urineRatio('UPCR', '10', 'mg/dL', invalid), null);
  }
  assert.equal(urineRatio('UPCR', '10', 'mg/L', '50'), null);
  assert.equal(urineRatio('UACR', '10', 'mg/L', '0'), null);
});
