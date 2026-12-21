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

test('concurrent save and copy share one verified Blob, with a manual fallback only for unsupported downloads', async context => {
   const previous = Object.getOwnPropertyDescriptor(globalThis, 'GM');
   context.after(() => {
      if (previous) Object.defineProperty(globalThis, 'GM', previous);
      else Reflect.deleteProperty(globalThis, 'GM');
   });
   context.mock.method(globalThis, 'setTimeout', (fn: () => void) => queueMicrotask(fn));
   const blob = new Blob(['test'], { type: 'image/jpeg' });
   const events: string[] = [];
   let failure = '';
   const manager = {
      info: { scriptHandler: 'Tampermonkey', version: '5.4.6226', downloadMode: 'browser' },
      xmlHttpRequest: async () => {
         events.push('request');
         return { status: 200, response: blob };
      },
      download: async (options: { url: Blob; name: string }) => {
         assert.equal(options.url, blob);
         events.push(options.name);
         if (failure) throw { error: failure };
      },
   };
   Object.defineProperty(globalThis, 'GM', { configurable: true, value: manager });
   const save = () => saveSlides([photo], '10', [0, 0], undefined, {
      manualSave: async file => {
         assert.equal(file, blob);
         events.push('manual');
      },
      onSaved: () => events.push('saved'),
   });
   const [copy] = await Promise.all([imageBlob(photo), save(), save()]);
   assert.equal(copy, blob);
   assert.deepEqual(events.splice(0), ['request', 'x-10-1.jpg', 'saved', 'saved']);
   failure = 'not_succeeded';
   await assert.rejects(save(), { error: failure });
   assert.deepEqual(events.splice(0), ['request', 'x-10-1.jpg']);
   failure = 'not_permitted';
   await save();
   assert.deepEqual(events.splice(0), ['request', 'x-10-1.jpg', 'manual', 'saved']);
   manager.info.version = '5.4.6225';
   await save();
   assert.deepEqual(events, ['request', 'manual', 'saved']);
});
