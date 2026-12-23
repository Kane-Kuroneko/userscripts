import assert from 'node:assert/strict';
import test from 'node:test';
import { pickDataUsage, videoAutoplayValue } from './video-autoplay';

test('video autoplay only accepts the official data-usage values', () => {
   assert.equal(videoAutoplayValue('Off'), 'Off');
   assert.equal(videoAutoplayValue('WiFiOnly'), 'WiFiOnly');
   assert.equal(videoAutoplayValue('Always'), 'Always');
   assert.equal(videoAutoplayValue(undefined), null);
   assert.equal(videoAutoplayValue('off'), null);
});

test('data usage module is recognized by the official read, fetch and update shapes', () => {
   const module = {
      read(state: { settings: { videoAutoplay?: string } }) {
         return state.settings.videoAutoplay;
      },
      update(value: string) {
         return { videoAutoplay: value };
      },
      fetch() {
         return 'fetchDataUsageSettings';
      },
      other(value: string) {
         return { videoAutoplay: value, note: 'fetchDataUsageSettings' };
      },
   };
   const picked = pickDataUsage(module);
   assert.equal(picked?.read({ settings: { videoAutoplay: 'WiFiOnly' } }), 'WiFiOnly');
   assert.deepEqual(picked?.update('Off'), { videoAutoplay: 'Off' });
   assert.equal(typeof picked?.fetch, 'function');
   assert.equal(pickDataUsage({ read() { return 1; } }), null);
});
