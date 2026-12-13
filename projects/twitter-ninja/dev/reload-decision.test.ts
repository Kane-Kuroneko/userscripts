import assert from 'node:assert/strict';
import test from 'node:test';
import { decideDevReload, DEV_RELOAD_LIMIT } from './reload-decision';

const current = {
   ready: true,
   hidden: false,
   reloading: false,
   running: 'aaaaaaaa',
   serverHash: 'bbbbbbbb',
   attemptsForHash: 0,
};

test('a page that is still loading or already reloading does not reload again', () => {
   assert.equal(decideDevReload({ ...current, ready: false }).action, 'wait');
   assert.equal(decideDevReload({ ...current, hidden: true }).action, 'wait');
   assert.equal(decideDevReload({ ...current, reloading: true }).action, 'wait');
   assert.equal(decideDevReload({ ...current, serverHash: null }).action, 'wait');
   assert.equal(decideDevReload({ ...current, serverHash: 'nope' }).action, 'wait');
});

test('a matching build does not reload', () => {
   const decision = decideDevReload({ ...current, serverHash: current.running, attemptsForHash: 3 });
   assert.equal(decision.action, 'current');
   assert.equal(decision.nextAttempts, 0);
});

test('a stale build reloads once per open page, then stops', () => {
   const first = decideDevReload(current);
   assert.deepEqual(first, { action: 'reload', warn: false, nextAttempts: 1 });
   const last = decideDevReload({ ...current, attemptsForHash: DEV_RELOAD_LIMIT - 1 });
   assert.equal(last.action, 'reload');
   assert.equal(last.nextAttempts, DEV_RELOAD_LIMIT);
   const stop = decideDevReload({ ...current, attemptsForHash: DEV_RELOAD_LIMIT });
   assert.deepEqual(stop, { action: 'give-up', warn: true, nextAttempts: DEV_RELOAD_LIMIT + 1 });
   const later = decideDevReload({ ...current, attemptsForHash: stop.nextAttempts });
   assert.equal(later.action, 'give-up');
   assert.equal(later.warn, false);
});
