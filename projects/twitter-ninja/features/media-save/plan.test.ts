import assert from 'node:assert/strict';
import test from 'node:test';
import { saveMode } from './plan';

test('one file saves immediately and multiple files require an explicit choice', () => {
   assert.equal(saveMode(0), 'direct');
   assert.equal(saveMode(1), 'direct');
   assert.equal(saveMode(2), 'pick');
   assert.equal(saveMode(4), 'pick');
});
