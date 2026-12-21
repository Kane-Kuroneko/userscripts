import assert from 'node:assert/strict';
import test from 'node:test';
import { imageBlob, saveSlides } from './download';
import type { GallerySlide } from './media';

const photo: GallerySlide = {
   kind: 'photo', downloadUrl: 'https://pbs.twimg.com/media/a.jpg',
   thumb: '', full: '', width: 0, height: 0, alt: '',
};

test('downloads and clipboard reads wait separately and recover after a failed transfer', async context => {
   const calls: string[] = [];
   const samples = [0, 0, 0.999999, 0.999999, 0.25, 0.75];
   context.mock.method(Math, 'random', () => samples.shift());
   context.mock.method(globalThis, 'setTimeout', (fn: () => void, ms: number) => {
      calls.push('wait ' + ms);
      queueMicrotask(fn);
   });
   const previous = Object.getOwnPropertyDescriptor(globalThis, 'GM');
   context.after(() => {
      if (previous) Object.defineProperty(globalThis, 'GM', previous);
      else Reflect.deleteProperty(globalThis, 'GM');
   });
   const blob = new Blob(['sample'], { type: 'image/jpeg' });
   const video = { ...photo, kind: 'video' as const, downloadUrl: 'https://video.twimg.com/a.mp4' };
   const xmlHttpRequest = async (options: { url: string; anonymous: boolean; redirect: string }) => {
      assert.equal(options.anonymous, true);
      assert.equal(options.redirect, 'error');
      calls.push(options.url);
      await Promise.resolve();
      calls.push('settled');
      return { status: options.url === video.downloadUrl ? 429 : 200, response: blob };
   };
   Object.defineProperty(globalThis, 'GM', { configurable: true, value: { xmlHttpRequest } });
   const save = saveSlides([video], '1', [0]);
   const copy = imageBlob(photo);
   await assert.rejects(save, /429/);
   assert.equal(await copy, blob);
   assert.equal(await imageBlob(photo), blob);
   await assert.rejects(imageBlob({ ...photo, downloadUrl: 'https://x.com/media/a.jpg' }));
   assert.deepEqual(calls, [
      'wait 220', video.downloadUrl, 'settled',
      'wait 480', photo.downloadUrl, 'settled',
      'wait 350', photo.downloadUrl, 'settled',
   ]);
});
