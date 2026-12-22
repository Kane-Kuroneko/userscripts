import assert from 'node:assert/strict';
import test, { type TestContext } from 'node:test';
import { JSDOM } from 'jsdom';
import { localBlob, readGroup } from '../media-save/local';
import { saveSlides } from './download';

function fixture(context: TestContext) {
   const { window } = new JSDOM('<main><article data-testid="tweet"><a href="/u/status/10"><time></time></a><div data-testid="tweetPhoto"><img></div></article></main>', { url: 'https://x.com/home' });
   const calls: string[] = [];
   const manager = {
      info: { scriptHandler: 'Tampermonkey', version: '5.4.6226', downloadMode: 'browser' },
      xmlHttpRequest: () => calls.push('request'),
      download: async ({ url, name }: { url: Blob; name: string }) => {
         assert.ok(url instanceof Blob);
         assert.equal(url.type, 'image/png');
         calls.push(name);
      },
   };
   const globals = {
      window, document: window.document, location: window.location, GM: manager,
      HTMLElement: window.HTMLElement, HTMLImageElement: window.HTMLImageElement,
      HTMLVideoElement: window.HTMLVideoElement, HTMLMediaElement: window.HTMLMediaElement,
   };
   for (const [key, value] of Object.entries(globals)) {
      const previous = Object.getOwnPropertyDescriptor(globalThis, key);
      Object.defineProperty(globalThis, key, { configurable: true, value });
      context.after(() => {
         if (previous) Object.defineProperty(globalThis, key, previous);
         else Reflect.deleteProperty(globalThis, key);
      });
   }
   context.after(() => window.close());
   context.mock.method(globalThis, 'fetch', () => calls.push('fetch'));
   const scope = window.document.querySelector('article')!;
   const image = scope.querySelector('img')!;
   Object.defineProperties(image, {
      currentSrc: { value: 'https://pbs.twimg.com/media/a.jpg?name=small', configurable: true },
      complete: { value: true }, naturalWidth: { value: 50 }, naturalHeight: { value: 40 },
   });
   const png = new Blob(['pixels'], { type: 'image/png' });
   const canvas = { drawImage() {}, getImageData() {} };
   Object.assign(window.HTMLCanvasElement.prototype, {
      getContext: () => canvas,
      toBlob: (done: BlobCallback) => done(png),
   });
   return { scope, image, manager, canvas, calls, png, window, read: () => readGroup(scope, () => {}) };
}

test('saving and copying use rendered pixels only, share the handoff and preserve manual fallback', async context => {
   const { read, calls, manager, png } = fixture(context);
   const group = read()!;
   const save = () => saveSlides(group, [0, 0], undefined, {
      manualSave: async file => {
         assert.equal(file, png);
         calls.push('manual');
      },
      onSaved: () => calls.push('saved'),
   });
   const [copy] = await Promise.all([localBlob(group, 0), save(), save()]);
   assert.equal(copy, png);
   assert.deepEqual(calls.splice(0), ['x-10-1.png', 'saved', 'saved']);
   manager.download = async () => { throw { error: 'not_succeeded' }; };
   await assert.rejects(save(), { error: 'not_succeeded' });
   assert.deepEqual(calls, []);
   manager.download = async () => { throw { error: 'not_permitted' }; };
   await save();
   assert.deepEqual(calls.splice(0), ['manual', 'saved']);
   manager.info.version = '5.4.6225';
   await save();
   assert.deepEqual(calls, ['manual', 'saved']);
});

test('a pending sibling, detached node or changed source invalidates the entire group', async context => {
   const { scope, read, calls, image } = fixture(context);
   const group = read()!;
   scope.insertAdjacentHTML('beforeend', '<div data-testid="tweetPhoto"></div>');
   assert.equal(read(), undefined);
   await assert.rejects(saveSlides(group, [0]), /changed/);
   scope.lastElementChild!.remove();
   Object.defineProperty(image, 'currentSrc', { value: 'https://pbs.twimg.com/media/new.jpg' });
   await assert.rejects(localBlob(group, 0), /changed/);
   const next = read()!;
   scope.remove();
   await assert.rejects(saveSlides(next, [0]), /changed/);
   assert.deepEqual(calls, []);
});

test('missing native media and video posters cannot substitute for the loaded post', context => {
   const { scope, read } = fixture(context);
   const media = [{ type: 'photo' }, { type: 'video' }];
   const entities = { tweets: { entities: { 10: { extended_entities: { media } } } } };
   const store = { getState: () => ({ entities }) };
   Object.assign(scope.closest('main')!, { __reactFiber$test: { memoizedProps: { value: { store } } } });
   assert.equal(read(), undefined);
   media.shift();
   assert.equal(read(), undefined);
});

test('unreadable pixels and cache misses never trigger a transfer', async context => {
   const { read, canvas, calls, window } = fixture(context);
   canvas.getImageData = () => { throw new Error('tainted'); };
   Object.assign(window, { caches: { match: async (url: string) => { calls.push(url); } } });
   assert.equal(read(), undefined);
   await new Promise(resolve => setImmediate(resolve));
   assert.equal(read(), undefined);
   assert.deepEqual(calls, ['https://pbs.twimg.com/media/a.jpg?name=small']);
});

test('video requires full native buffering and a complete matching cached MP4', async context => {
   const { scope, read, calls, window } = fixture(context);
   scope.insertAdjacentHTML('beforeend', '<div data-testid="videoPlayer"><video></video></div>');
   const video = scope.querySelector('video')!;
   let end = 9;
   let status = 206;
   const src = 'https://video.twimg.com/clip.mp4';
   const blob = new Blob(['movie'], { type: 'video/mp4' });
   Object.defineProperties(video, {
      currentSrc: { value: src }, readyState: { value: 4 }, duration: { value: 10 },
      buffered: { value: { length: 1, start: () => 0, end: () => end } },
   });
   Object.assign(window, { caches: { match: async (url: string) => {
      calls.push(url);
      return { url, status, headers: new Map(), blob: async () => blob };
   } } });
   assert.equal(read(), undefined);
   assert.deepEqual(calls, []);
   end = 10;
   assert.equal(read(), undefined);
   await new Promise(resolve => setImmediate(resolve));
   assert.equal(read(), undefined);
   end = 0;
   assert.equal(read(), undefined);
   status = 200;
   end = 10;
   assert.equal(read(), undefined);
   await new Promise(resolve => setImmediate(resolve));
   const group = read()!;
   assert.equal(await localBlob(group, 1), blob);
   end = 3;
   await assert.rejects(saveSlides(group, [0]), /changed/);
   assert.deepEqual(calls, [src, src]);
});
