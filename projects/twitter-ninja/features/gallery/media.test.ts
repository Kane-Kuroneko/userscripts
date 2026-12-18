import assert from 'node:assert/strict';
import test from 'node:test';
import { canSave } from './media';
import { saveFile } from './download';

test('only exact image and direct video CDN origins are downloadable', () => {
   assert.ok(canSave({ kind: 'photo', downloadUrl: 'https://pbs.twimg.com/media/id?format=png&name=small' }));
   assert.ok(canSave({ kind: 'video', downloadUrl: 'https://video.twimg.com/ext_tw_video/id.mp4?tag=1' }));
   for (const downloadUrl of [
      'https://pbs.twimg.com.example.org/media/1', 'https://pbs.twimg.com/profile_images/photo.jpg',
      'http://pbs.twimg.com/media/id', 'https://x.com/status/1', 'https://pbs.twimg.com:4040/media/id',
      'blob:https://x.com/example', 'https://video.twimg.com/id.m3u8', 'https://video.twimg.com/id.m3u8?name=.mp4',
   ]) {
      assert.equal(canSave({ kind: 'photo', downloadUrl }), false);
      assert.equal(canSave({ kind: 'video', downloadUrl }), false);
   }
});

test('a failed manual save makes one anonymous request, without retry or size rewriting', async () => {
   const requests: unknown[] = [];
   const url = 'https://pbs.twimg.com/media/id?format=jpg&name=small';
   Object.assign(globalThis, { GM: { xmlHttpRequest: async (options: unknown) => {
      requests.push(options);
      return { status: 429 };
   } } });
   try {
      await assert.rejects(saveFile({ kind: 'photo', downloadUrl: url }, 'file.jpg'), /429/);
      await assert.rejects(saveFile({ kind: 'video', downloadUrl: 'blob:in-page' }, 'file.mp4'), /Unsupported/);
      assert.deepEqual(requests, [{ method: 'GET', url, anonymous: true, responseType: 'blob', redirect: 'error', timeout: 120000 }]);
   } finally {
      Reflect.deleteProperty(globalThis, 'GM');
   }
});
