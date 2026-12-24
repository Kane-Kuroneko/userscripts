import assert from 'node:assert/strict';
import test from 'node:test';
import { reserveRequestStartAt } from '../../services/api.service';

test('concurrent profile and conversation reads reserve separate start times', () => {
   const interval = 220;
   const first = reserveRequestStartAt(1000, 0, interval);
   const second = reserveRequestStartAt(1000, first, interval);
   const third = reserveRequestStartAt(1000, second, interval);

   assert.deepEqual([first, second, third], [1000, 1220, 1440]);
   assert.equal(reserveRequestStartAt(2000, third, interval), 2000);
});
