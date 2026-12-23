import assert from 'node:assert/strict';
import test from 'node:test';
import { saveMode } from './plan';

test('one file saves immediately and several files wait for a choice', () => {
   assert.equal(saveMode(0), 'direct');
   assert.equal(saveMode(1), 'direct');
   assert.equal(saveMode(2), 'pick');
   assert.equal(saveMode(4), 'pick');
});
